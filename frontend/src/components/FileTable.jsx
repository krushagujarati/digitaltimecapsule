"use client"

export default function FileTable({ files, onDelete, onDownload }) {
  return (
    <div className="card">
      <h3>Your Files</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Size (bytes)</th>
            <th>Upload Date</th>
            <th>Unlock Date</th>
            <th>Status</th>
            <th style={{ width: 160 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map((f) => {
            const locked = f.locked
            return (
              <tr key={f.id}>
                <td>{f.filename}</td>
                <td>{f.contentType || "-"}</td>
                <td>{f.size}</td>
                <td>{new Date(f.uploadDate).toLocaleString()}</td>
                <td>{f.unlockAt ? new Date(f.unlockAt).toLocaleString() : "-"}</td>
                <td>{locked ? "Locked" : "Unlocked"}</td>
                <td style={{ display: "flex", gap: 8 }}>
                  <button className="button" disabled={locked} onClick={() => onDownload(f)}>
                    Download
                  </button>
                  <button className="button" style={{ background: "#ef4444" }} onClick={() => onDelete(f)}>
                    Delete
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
