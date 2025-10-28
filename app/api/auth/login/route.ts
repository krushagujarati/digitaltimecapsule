// app/api/auth/login/route.ts

import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/mongo"
import bcrypt from "bcryptjs"
import { signJwt, setAuthCookie } from "@/lib/auth"

export async function POST(req: NextRequest) {
  const { email, password } = await req.json().catch(() => ({}))
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 })
  }

  const db = await getDb()
  const user = await db.collection("users").findOne({ email })
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 })
  }

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 })
  }

  const token = signJwt({ sub: String(user._id), email })
  setAuthCookie(token)
  return NextResponse.json({ ok: true })
}
