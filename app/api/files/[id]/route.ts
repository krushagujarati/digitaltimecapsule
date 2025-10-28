// app/api/files/[id]/route.ts
// GET: download if unlocked (decrypt)
// DELETE: delete if owner

import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { getBucket, getDb } from "@/lib/mongo"
import { getUserFromCookies } from "@/lib/auth"
import { decryptBuffer } from "@/lib/crypto"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUserFromCookies()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const db = await getDb()
  const _id = new ObjectId(params.id)
  const fileDoc = await db.collection("capsules.files").findOne({ _id })
  if (!fileDoc) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (fileDoc.metadata?.userId !== user.sub) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const unlockAt = new Date(fileDoc.metadata?.unlockAt)
  if (Date.now() < unlockAt.getTime()) {
    return NextResponse.json({ error: "Locked", unlockAt: fileDoc.metadata?.unlockAt }, { status: 403 })
  }

  // Download encrypted bytes from GridFS
  const bucket = await getBucket()
  const chunks: Buffer[] = []
  await new Promise<void>((resolve, reject) => {
    bucket
      .openDownloadStream(_id)
      .on("data", (d) => chunks.push(d))
      .on("end", () => resolve())
      .on("error", reject)
  })
  const encrypted = Buffer.concat(chunks)
  const iv = Buffer.from(fileDoc.metadata.iv, "base64")
  const authTag = Buffer.from(fileDoc.metadata.authTag, "base64")
  const decrypted = decryptBuffer(encrypted, iv, authTag)

  const headers = new Headers()
  headers.set("Content-Type", fileDoc.metadata.contentTypeOriginal || "application/octet-stream")
  headers.set(
    "Content-Disposition",
    `attachment; filename="${encodeURIComponent(fileDoc.metadata.filenameOriginal || "download")}"`,
  )
  return new NextResponse(decrypted, { headers, status: 200 })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUserFromCookies()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const db = await getDb()
  const _id = new ObjectId(params.id)
  const fileDoc = await db.collection("capsules.files").findOne({ _id })
  if (!fileDoc) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (fileDoc.metadata?.userId !== user.sub) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const bucket = await (await import("@/lib/mongo")).getBucket()
  await bucket.delete(_id)
  return NextResponse.json({ ok: true })
}
