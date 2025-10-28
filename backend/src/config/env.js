import dotenv from "dotenv"
dotenv.config()

const required = (name) => {
  const v = process.env[name]
  if (!v) throw new Error(`Missing env var: ${name}`)
  return v
}

export const PORT = process.env.PORT || 4000
export const MONGODB_URI = required("MONGODB_URI")
export const JWT_SECRET = required("JWT_SECRET")
export const ENCRYPTION_KEY_B64 = required("ENCRYPTION_KEY")
export const CORS_ORIGIN = required("CORS_ORIGIN")
