"use client"

import { useEffect, useState } from "react"
import api from "../api/axios.js"
import UploadBox from "../components/UploadBox.jsx"
import FileTable from "../components/FileTable.jsx"
import ActivityLog from "../components/ActivityLog.jsx"
import { useNavigate } from "react-router-dom"

export default function Dashboard() {
  const [files, setFiles] = useState([])
  const [logs, setLogs] = useState([])
  const navigate = useNavigate()

  async function refresh() {
    try {
      const [f, l] = await Promise.all([api.get("/api/files/mine"), api.get("/api/logs/mine")])
      setFiles(f.data.files || [])
      setLogs(l.data.logs || [])
    } catch (e) {
      if (e?.response?.status === 401) navigate("/login")
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  function download(f) {
    const url = `${api.defaults.baseURL}/api/files/${f.id}`
    // Trigger browser download
    window.open(url, "_blank", "noopener")
  }

  async function remove(f) {
    if (!confirm(`Delete ${f.filename}?`)) return
    await api.delete(`/api/files/${f.id}`)
    refresh()
  }

  return (
    <div className="grid">
      <UploadBox onUploaded={refresh} />
      <FileTable files={files} onDownload={download} onDelete={remove} />
      <ActivityLog logs={logs} />
    </div>
  )
}
