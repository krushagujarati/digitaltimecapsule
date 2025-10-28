"use client"

import { useEffect, useState } from "react"
import { api } from "../api.js"

export default function Logs() {
  const [logs, setLogs] = useState([])
  useEffect(() => {
    api.get("/logs").then(({ data }) => setLogs(data.logs || []))
  }, [])
  return (
    <div className="grid" style={{ gap: 8 }}>
      {logs.length === 0 && <div className="muted">No recent activity</div>}
      {logs.slice(0, 10).map((l) => (
        <div key={l._id} className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <span className="badge">{l.type}</span>{" "}
            <span className="muted">{new Date(l.createdAt).toLocaleString()}</span>
          </div>
          <div className="muted">{l.filename || l.fileId}</div>
        </div>
      ))}
    </div>
  )
}
