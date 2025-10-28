// app/page.tsx
// Simple landing with links

import Link from "next/link"

export default function HomePage() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center gap-6 text-center">
      <h1 className="text-3xl md:text-4xl font-semibold text-balance">Digital Time Capsule</h1>
      <p className="max-w-prose text-pretty">
        Securely preserve your memories with end-to-end encryption and unlock them on a future date.
      </p>
      <div className="flex gap-3">
        <Link className="px-4 py-2 rounded-md bg-primary text-primary-foreground" href="/register">
          Get Started
        </Link>
        <Link className="px-4 py-2 rounded-md border" href="/login">
          Sign In
        </Link>
      </div>
    </main>
  )
}
