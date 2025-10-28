import jwt from "jsonwebtoken"
import cookie from "cookie"
import { JWT_SECRET } from "../config/env.js"

export function requireAuth(req, res, next) {
  try {
    let token
    // From cookie
    if (req.headers.cookie) {
      const parsed = cookie.parse(req.headers.cookie || "")
      token = parsed.token
    }
    // Fallback to Bearer header
    if (!token) {
      const auth = req.headers.authorization || ""
      if (auth.startsWith("Bearer ")) token = auth.slice(7)
    }
    if (!token) return res.status(401).json({ error: "Unauthorized" })
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = { id: payload.sub, email: payload.email }
    next()
  } catch (e) {
    return res.status(401).json({ error: "Unauthorized" })
  }
}
