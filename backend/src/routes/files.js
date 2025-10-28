import express from "express"
import Busboy from "busboy"
import { getDB } from "../config/db.js"
import { requireAuth } from "../middleware/auth.js"
import { ObjectId } from "mongodb"
import { createCipher, createDecipher } from "../utils/crypto.js"

const router = express.Router()

// POST /api/files/upload (multipart/form-data) fields: unlockAt (ISO), file
router.post("/upload", requireAuth, async (req, res, next) => {
  try {
    const busboy = Busboy({ headers: req.headers })
    const { db, bucket } = getDB()
    let unlockAtStr = null
    let handled = false

    busboy.on("field", (name, value) => {
      if (name === "unlockAt") unlockAtStr = value
    })

    busboy.on("file", (name, file, info) => {
      if (name !== "file") return file.resume()
      if (handled) return file.resume()
      handled = true

      const { filename, mimeType } = info
      const unlockAt = unlockAtStr ? new Date(unlockAtStr) : null
      if (!unlockAt || isNaN(unlockAt.getTime())) {
        file.resume()
        return res.status(400).json({ error: "Invalid unlockAt datetime" })
      }

      const { cipher, iv } = createCipher()
      const uploadStream = bucket.openUploadStream(filename, {
        contentType: mimeType,
        metadata: {
          userId: req.user.id,
          unlockAt,
          iv: iv.toString("base64"),
          // authTag will be set after finish
        },
      })

      file.pipe(cipher).pipe(uploadStream)

      uploadStream.on("error", (err) => next(err))

      uploadStream.on("finish", async (gfsFile) => {
        try {
          const authTag = cipher.getAuthTag()
          await db
            .collection("files.files")
            .updateOne({ _id: gfsFile._id }, { $set: { "metadata.authTag": authTag.toString("base64") } })
          await db.collection("activities").insertOne({
            type: "upload",
            fileId: gfsFile._id,
            filename,
            userId: req.user.id,
            createdAt: new Date(),
          })
          res.status(201).json({
            id: gfsFile._id.toString(),
            filename,
            contentType: mimeType,
            unlockAt,
          })
        } catch (e) {
          next(e)
        }
      })
    })

    req.pipe(busboy)
  } catch (e) {
    next(e)
  }
})

// GET /api/files/mine - list files for current user
router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const { db } = getDB()
    const files = await db
      .collection("files.files")
      .find({ "metadata.userId": req.user.id })
      .sort({ uploadDate: -1 })
      .toArray()

    const mapped = files.map((f) => ({
      id: f._id.toString(),
      filename: f.filename,
      contentType: f.contentType,
      size: f.length,
      uploadDate: f.uploadDate,
      unlockAt: f.metadata?.unlockAt || null,
      locked: f.metadata?.unlockAt ? new Date() < new Date(f.metadata.unlockAt) : false,
    }))
    res.json({ files: mapped })
  } catch (e) {
    next(e)
  }
})

// GET /api/files/:id - download (only after unlock date)
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const { db, bucket } = getDB()
    let id
    try {
      id = new ObjectId(req.params.id)
    } catch {
      return res.status(400).json({ error: "Invalid id" })
    }

    const fileDoc = await db.collection("files.files").findOne({ _id: id })
    if (!fileDoc) return res.status(404).json({ error: "Not found" })
    if (fileDoc.metadata?.userId !== req.user.id) return res.status(403).json({ error: "Forbidden" })

    const unlockAt = fileDoc.metadata?.unlockAt ? new Date(fileDoc.metadata.unlockAt) : null
    if (!unlockAt) return res.status(500).json({ error: "File missing unlockAt" })
    const now = new Date()
    if (now < unlockAt) {
      await db.collection("activities").insertOne({
        type: "access-denied-locked",
        fileId: id,
        filename: fileDoc.filename,
        userId: req.user.id,
        createdAt: new Date(),
      })
      return res.status(403).json({ error: "File is locked until unlock date" })
    }

    const iv = Buffer.from(fileDoc.metadata?.iv || "", "base64")
    const authTag = Buffer.from(fileDoc.metadata?.authTag || "", "base64")
    if (iv.length !== 12 || authTag.length !== 16) return res.status(500).json({ error: "Missing IV/AuthTag" })

    res.setHeader("Content-Type", fileDoc.contentType || "application/octet-stream")
    res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(fileDoc.filename)}"`)

    const downloadStream = bucket.openDownloadStream(id)
    const decipher = createDecipher(iv, authTag)
    downloadStream.on("error", (err) => next(err))

    downloadStream
      .pipe(decipher)
      .on("error", (err) => next(err))
      .pipe(res)
      .on("finish", async () => {
        await db.collection("activities").insertOne({
          type: "download",
          fileId: id,
          filename: fileDoc.filename,
          userId: req.user.id,
          createdAt: new Date(),
        })
      })
  } catch (e) {
    next(e)
  }
})

// DELETE /api/files/:id - delete file
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const { db, bucket } = getDB()
    let id
    try {
      id = new ObjectId(req.params.id)
    } catch {
      return res.status(400).json({ error: "Invalid id" })
    }
    const fileDoc = await db.collection("files.files").findOne({ _id: id })
    if (!fileDoc) return res.status(404).json({ error: "Not found" })
    if (fileDoc.metadata?.userId !== req.user.id) return res.status(403).json({ error: "Forbidden" })

    await bucket.delete(id)
    await db.collection("activities").insertOne({
      type: "delete",
      fileId: id,
      filename: fileDoc.filename,
      userId: req.user.id,
      createdAt: new Date(),
    })
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})

export default router
