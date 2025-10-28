// app/api/auth/register/route.ts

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
  const existing = await db.collection("users").findOne({ email })
  if (existing) {
    return NextResponse.json({ error: "Email already registered." }, { status: 409 })
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const { insertedId } = await db.collection("users").insertOne({
    email,
    passwordHash,
    createdAt: new Date(),
  })

  const token = signJwt({ sub: String(insertedId), email })
  setAuthCookie(token)
  return NextResponse.json({ ok: true })
}
