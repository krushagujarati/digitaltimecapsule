"use client"

import { useState } from "react"
import { api } from "../api.js"

export default function UploadForm() {
  const [file, setFile] = useState(null)
  const [unlockAt, setUnlockAt] = useState("")
  const [status, setStatus] = useState("")

  async function onSubmit(e) {
    e.preventDefault()
    if (!file) return setStatus("Please select a file")
    setStatus("Uploading...")
    try {
      const fd = new FormData()
      fd.append("file", file)
      if (unlockAt) fd.append("unlockAt", unlockAt)
      await api.post("/files/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      setStatus("Uploaded successfully")
      setFile(null)
      setUnlockAt("")
    } catch (e) {
      setStatus(e.response?.data?.error || "Upload failed")
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid" style={{ gap: 12 }}>
      <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <label className="muted">Unlock date and time</label>
      <input type="datetime-local" value={unlockAt} onChange={(e) => setUnlockAt(e.target.value)} />
      <button type="submit">Upload</button>
      {status && <div className="muted">{status}</div>}
    </form>
  )
}
