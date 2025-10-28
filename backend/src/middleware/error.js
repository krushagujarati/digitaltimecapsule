export function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error("[error]", err)
  if (res.headersSent) return next(err)
  res.status(err.status || 500).json({ error: err.message || "Server error" })
}
