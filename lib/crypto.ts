// lib/crypto.ts
// AES-256-GCM encryption/decryption helpers for buffers

import crypto from "crypto"

const keyB64 = process.env.ENCRYPTION_KEY
if (!keyB64) {
  throw new Error("Missing ENCRYPTION_KEY environment variable. Expect a 32-byte key base64-encoded.")
}

const key = Buffer.from(keyB64, "base64")
if (key.length !== 32) {
  throw new Error("ENCRYPTION_KEY must decode to 32 bytes (AES-256).")
}

export function encryptBuffer(plain: Buffer) {
  const iv = crypto.randomBytes(12) // 96-bit IV recommended for GCM
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv)
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()])
  const authTag = cipher.getAuthTag()
  return { encrypted, iv, authTag }
}

export function decryptBuffer(encrypted: Buffer, iv: Buffer, authTag: Buffer) {
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv)
  decipher.setAuthTag(authTag)
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()])
  return decrypted
}
