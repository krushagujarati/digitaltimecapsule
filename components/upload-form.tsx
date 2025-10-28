// components/upload-form.tsx

"use client"

import type React from "react"

import { useState, useRef } from "react"

export default function UploadForm({ onUploaded }: { onUploaded?: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [unlockAt, setUnlockAt] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    const f = e.dataTransfer.files?.[0]
    if (f) setFile(f)
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file || !unlockAt) {
      setError("File and unlock date are required.")
      return
    }
    setLoading(true)
    setError(null)
    const fd = new FormData()
    fd.append("file", file)
    // Use ISO date input value directly
    fd.append("unlockAt", new Date(unlockAt).toISOString())

    const res = await fetch("/api/files/upload", { method: "POST", body: fd })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      setError(data.error || "Upload failed")
      return
    }
    setFile(null)
    setUnlockAt("")
    if (inputRef.current) inputRef.current.value = ""
    onUploaded?.()
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 border rounded-lg p-4">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className="rounded-md border-dashed border p-6 text-center"
      >
        <p className="mb-2">Drag & drop a file here</p>
        <p className="text-sm text-muted-foreground mb-2">or</p>
        <input ref={inputRef} type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {file && <p className="mt-2 text-sm">Selected: {file.name}</p>}
      </div>
      <label className="grid gap-2">
        <span>Unlock date/time</span>
        <input
          type="datetime-local"
          className="border rounded-md px-3 py-2"
          value={unlockAt}
          onChange={(e) => setUnlockAt(e.target.value)}
          required
        />
      </label>
      {error && <p className="text-destructive">{error}</p>}
      <button disabled={loading} className="px-4 py-2 rounded-md bg-primary text-primary-foreground">
        {loading ? "Uploading..." : "Upload"}
      </button>
    </form>
  )
}
