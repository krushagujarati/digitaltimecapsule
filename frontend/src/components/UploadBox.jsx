"use client"

import { useState, useRef } from "react"
import api from "../api/axios.js"

export default function UploadBox({ onUploaded }) {
  const [dragOver, setDragOver] = useState(false)
  const [unlockAt, setUnlockAt] = useState("")
  const inputRef = useRef()

  async function upload(file) {
    if (!unlockAt) {
      alert("Please choose an unlock date/time.")
      return
    }
    const fd = new FormData()
    fd.append("file", file)
    fd.append("unlockAt", new Date(unlockAt).toISOString())
    await api.post("/api/files/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    setUnlockAt("")
    onUploaded?.()
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) upload(file)
  }

  function onPick(e) {
    const file = e.target.files?.[0]
    if (file) upload(file)
  }

  return (
    <div className="card">
      <h3>Upload a file</h3>
      <div className="grid grid-2">
        <div
          className="upload-drop"
          style={{ background: dragOver ? "#e0f2fe" : undefined }}
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <p>Drag & drop or click to choose file</p>
          <input ref={inputRef} type="file" style={{ display: "none" }} onChange={onPick} />
        </div>
        <div>
          <label>Unlock date/time</label>
          <input type="datetime-local" value={unlockAt} onChange={(e) => setUnlockAt(e.target.value)} />
          <p style={{ color: "var(--muted)" }}>File will only be downloadable after this time.</p>
        </div>
      </div>
    </div>
  )
}
