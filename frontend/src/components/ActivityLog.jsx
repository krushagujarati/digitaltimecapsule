export default function ActivityLog({ logs }) {
  return (
    <div className="card">
      <h3>Activity Log</h3>
      <table className="table">
        <thead>
          <tr>
            <th>When</th>
            <th>Type</th>
            <th>File</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((l, idx) => (
            <tr key={idx}>
              <td>{new Date(l.createdAt).toLocaleString()}</td>
              <td>{l.type}</td>
              <td>{l.filename || l.fileId}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
