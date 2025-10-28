// app/api/auth/me/route.ts

import { NextResponse } from "next/server"
import { getUserFromCookies } from "@/lib/auth"

export async function GET() {
  const user = getUserFromCookies()
  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 200 })
  }
  return NextResponse.json({ authenticated: true, user })
}
