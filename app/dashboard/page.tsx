// app/dashboard/page.tsx
// Server component: check auth, render dashboard with upload and list

import { redirect } from "next/navigation"
import UploadForm from "@/components/upload-form"
import FileList from "@/components/file-list"
import { cookies } from "next/headers"
import { verifyJwt } from "@/lib/auth"

async function getAuth() {
  const token = cookies().get("token")?.value
  if (!token) return null
  return verifyJwt(token)
}

export default async function DashboardPage() {
  const user = await getAuth()
  if (!user) redirect("/login")

  async function logout() {
    "use server"
    await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/auth/logout`, { method: "POST" })
    // No direct redirect server-side here; client will handle via link or refresh
  }

  return (
    <main className="max-w-3xl mx-auto py-10 grid gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your Time Capsule</h1>
        <form action={logout}>
          <button className="px-3 py-2 rounded-md border">Log out</button>
        </form>
      </div>
      <UploadForm
        onUploaded={() => {
          /* FileList uses SWR mutate implicitly on demand */
        }}
      />
      <section>
        <h2 className="text-xl font-medium mb-3">Files</h2>
        <FileList />
      </section>
    </main>
  )
}
