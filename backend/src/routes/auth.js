import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { getDB } from "../config/db.js"
import { JWT_SECRET } from "../config/env.js"

const router = express.Router()

router.post("/signup", async (req, res, next) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) return res.status(400).json({ error: "Email and password required" })
    const { db } = getDB()
    const existing = await db.collection("users").findOne({ email })
    if (existing) return res.status(409).json({ error: "Email already in use" })
    const hash = await bcrypt.hash(password, 12)
    const insert = await db.collection("users").insertOne({ email, password: hash, createdAt: new Date() })
    const userId = insert.insertedId.toString()

    const token = jwt.sign({ sub: userId, email }, JWT_SECRET, { expiresIn: "7d" })
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    res.status(201).json({ user: { id: userId, email } })
  } catch (e) {
    next(e)
  }
})

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) return res.status(400).json({ error: "Email and password required" })
    const { db } = getDB()
    const user = await db.collection("users").findOne({ email })
    if (!user) return res.status(401).json({ error: "Invalid credentials" })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(401).json({ error: "Invalid credentials" })

    const token = jwt.sign({ sub: user._id.toString(), email }, JWT_SECRET, { expiresIn: "7d" })
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    res.json({ user: { id: user._id.toString(), email } })
  } catch (e) {
    next(e)
  }
})

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })
  res.json({ ok: true })
})

router.get("/me", async (req, res) => {
  // This route trusts auth middleware in index to populate req.user if needed in the future
  const token = req.cookies?.token
  if (!token) return res.status(200).json({ user: null })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    res.json({ user: { id: payload.sub, email: payload.email } })
  } catch {
    res.json({ user: null })
  }
})

export default router
