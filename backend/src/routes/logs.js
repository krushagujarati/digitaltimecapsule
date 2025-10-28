import express from "express"
import { getDB } from "../config/db.js"
import { requireAuth } from "../middleware/auth.js"

const router = express.Router()

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const { db } = getDB()
    const logs = await db
      .collection("activities")
      .find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray()
    res.json({ logs })
  } catch (e) {
    next(e)
  }
})

export default router
