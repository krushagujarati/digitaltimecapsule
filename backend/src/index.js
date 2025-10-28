import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import { connectDB } from "./config/db.js"
import { PORT, CORS_ORIGIN } from "./config/env.js"
import authRoutes from "./routes/auth.js"
import fileRoutes from "./routes/files.js"
import logRoutes from "./routes/logs.js"
import { errorHandler } from "./middleware/error.js"

async function main() {
  await connectDB()
  const app = express()

  app.use(cors({ origin: CORS_ORIGIN, credentials: true }))
  app.use(cookieParser())
  app.use(express.json())

  app.get("/api/health", (_req, res) => res.json({ ok: true }))

  app.use("/api/auth", authRoutes)
  app.use("/api/files", fileRoutes)
  app.use("/api/logs", logRoutes)

  app.use(errorHandler)

  app.listen(PORT, () => {
    console.log(`[server] http://localhost:${PORT}`)
  })
}

main().catch((e) => {
  console.error("Fatal:", e)
  process.exit(1)
})
