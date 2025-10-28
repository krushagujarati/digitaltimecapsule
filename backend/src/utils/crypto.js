import crypto from "crypto"
import { ENCRYPTION_KEY_B64 } from "../config/env.js"

const KEY = Buffer.from(ENCRYPTION_KEY_B64, "base64")
if (KEY.length !== 32) {
  throw new Error("ENCRYPTION_KEY must decode to 32 bytes (base64).")
}

export function createCipher() {
  const iv = crypto.randomBytes(12) // GCM recommended 12-byte IV
  const cipher = crypto.createCipheriv("aes-256-gcm", KEY, iv)
  return { cipher, iv }
}

export function createDecipher(iv, authTag) {
  const decipher = crypto.createDecipheriv("aes-256-gcm", KEY, iv)
  decipher.setAuthTag(authTag)
  return decipher
}
