// components/file-list.tsx

"use client"

import useSWR from "swr"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function FileList() {
  const { data, mutate, isLoading } = useSWR<{ files: any[] }>("/api/files/list", fetcher)

  async function download(id: string) {
    const res = await fetch(`/api/files/${id}`)
    if (res.status === 403) {
      const j = await res.json()
      alert(`This file is locked until ${j.unlockAt}`)
      return
    }
    if (!res.ok) {
      alert("Download failed")
      return
    }
    const blob = await res.blob()
    const cd = res.headers.get("Content-Disposition") || ""
    const match = cd.match(/filename="(.+)"/)
    const name = match ? decodeURIComponent(match[1]) : "download"
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  async function remove(id: string) {
    if (!confirm("Delete this file?")) return
    const res = await fetch(`/api/files/${id}`, { method: "DELETE" })
    if (!res.ok) {
      alert("Delete failed")
      return
    }
    mutate()
  }

  if (isLoading) return <p>Loading files...</p>
  const files = data?.files ?? []

  return (
    <div className="grid gap-3">
      {files.length === 0 && <p className="text-sm text-muted-foreground">No files yet.</p>}
      {files.map((f) => {
        const unlockAt = new Date(f.metadata.unlockAt)
        const locked = Date.now() < unlockAt.getTime()
        return (
          <div key={String(f._id)} className="flex items-center justify-between border rounded-md p-3">
            <div className="min-w-0">
              <p className="font-medium truncate">{f.metadata.filenameOriginal}</p>
              <p className="text-xs text-muted-foreground">
                Uploaded: {new Date(f.uploadDate).toLocaleString()} • Unlocks: {unlockAt.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {locked ? (
                <span className="px-2 py-1 text-xs rounded bg-muted text-muted-foreground">Locked</span>
              ) : (
                <button
                  className="px-3 py-1 rounded-md bg-primary text-primary-foreground"
                  onClick={() => download(f._id)}
                >
                  Download
                </button>
              )}
              <button className="px-3 py-1 rounded-md border" onClick={() => remove(f._id)}>
                Delete
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
