// app/api/files/upload/route.ts
// Handles encrypted upload to GridFS with unlock date

import { type NextRequest, NextResponse } from "next/server"
import { getBucket } from "@/lib/mongo"
import { getUserFromCookies } from "@/lib/auth"
import { encryptBuffer } from "@/lib/crypto"
import { Readable } from "stream"
import type { ObjectId } from "mongodb"

export const maxDuration = 60 // allow longer processing time

export async function POST(req: NextRequest) {
  const user = getUserFromCookies()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const form = await req.formData()
  const file = form.get("file") as File | null
  const unlockAtStr = (form.get("unlockAt") as string | null) || null

  if (!file) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 })
  }
  if (!unlockAtStr) {
    return NextResponse.json({ error: "Missing unlockAt" }, { status: 400 })
  }

  const unlockAt = new Date(unlockAtStr)
  if (isNaN(unlockAt.getTime())) {
    return NextResponse.json({ error: "Invalid unlockAt date" }, { status: 400 })
  }

  const arrayBuf = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuf)

  const { encrypted, iv, authTag } = encryptBuffer(buffer)

  const bucket = await getBucket()
  const filename = file.name
  const contentType = file.type || "application/octet-stream"
  const sizeOriginal = buffer.length

  const stream = Readable.from(encrypted)
  const uploadStream = bucket.openUploadStream(filename, {
    contentType,
    metadata: {
      userId: user.sub,
      unlockAt: unlockAt.toISOString(),
      iv: iv.toString("base64"),
      authTag: authTag.toString("base64"),
      sizeOriginal,
      filenameOriginal: filename,
      contentTypeOriginal: contentType,
      createdAt: new Date().toISOString(),
    },
  })

  await new Promise<void>((resolve, reject) => {
    stream.pipe(uploadStream)
    uploadStream.on("finish", () => resolve())
    uploadStream.on("error", reject)
  })

  return NextResponse.json({ ok: true, fileId: String(uploadStream.id as ObjectId) })
}
