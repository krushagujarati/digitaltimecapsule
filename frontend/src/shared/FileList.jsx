"use client"

import { useEffect, useState } from "react"
import { api } from "../api.js"

export default function FileList() {
  const [files, setFiles] = useState([])
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    api.get("/files/list").then(({ data }) => setFiles(data.files || []))
  }, [refresh])

  async function download(f) {
    try {
      const res = await api.get(`/files/${f._id}/download`, { responseType: "blob" })
      const blob = new Blob([res.data], { type: f.contentType || "application/octet-stream" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = f.filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (e) {
      alert(e.response?.data?.error || "Download failed")
    }
  }

  async function remove(id) {
    if (!confirm("Delete this file?")) return
    await api.delete(`/files/${id}`)
    setRefresh((x) => x + 1)
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Uploaded</th>
            <th>Unlock at</th>
            <th>Status</th>
            <th>Size</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map((f) => {
            const uploaded = new Date(f.uploadDate).toLocaleString()
            const unlock = f.unlockAt ? new Date(f.unlockAt).toLocaleString() : "—"
            const status = f.locked ? "Locked" : "Unlocked"
            return (
              <tr key={f._id}>
                <td>{f.filename}</td>
                <td>{uploaded}</td>
                <td>{unlock}</td>
                <td>
                  <span className={`badge ${f.locked ? "locked" : "unlocked"}`}>{status}</span>
                </td>
                <td>{formatSize(f.size)}</td>
                <td style={{ textAlign: "right" }}>
                  <div className="row" style={{ justifyContent: "flex-end" }}>
                    <button className="secondary" disabled={f.locked} onClick={() => download(f)}>
                      Download
                    </button>
                    <button className="danger" onClick={() => remove(f._id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function formatSize(bytes = 0) {
  const units = ["B", "KB", "MB", "GB", "TB"]
  let i = 0
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024
    i++
  }
  return `${bytes.toFixed(1)} ${units[i]}`
}
