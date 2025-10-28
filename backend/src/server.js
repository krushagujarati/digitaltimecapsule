require("express-async-errors")
const express = require("express")
const cors = require("cors")
const cookieParser = require("cookie-parser")
const { connectMongo } = require("./config/db")
const { FRONTEND_ORIGIN, PORT } = require("./config/env")
const { errorHandler } = require("./middleware/error")

const authRoutes = require("./routes/auth")
const fileRoutes = require("./routes/files")
const logRoutes = require("./routes/logs")

async function start() {
  await connectMongo()

  const app = express()
  app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }))
  app.use(express.json())
  app.use(cookieParser())

  app.get("/", (req, res) => res.json({ ok: true, name: "Digital Time Capsule API" }))

  app.use("/auth", authRoutes)
  app.use("/files", fileRoutes)
  app.use("/logs", logRoutes)

  app.use(errorHandler)

  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`))
}

start().catch((e) => {
  console.error("Failed to start server", e)
  process.exit(1)
})
