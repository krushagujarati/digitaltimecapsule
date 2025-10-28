// lib/auth.ts
// JWT helpers and request user extraction

import { cookies } from "next/headers"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error("Missing JWT_SECRET environment variable.")
}

export type JwtPayload = {
  sub: string // userId
  email: string
}

export function signJwt(payload: JwtPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" })
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}

export function setAuthCookie(token: string) {
  cookies().set("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
}

export function clearAuthCookie() {
  cookies().set("token", "", { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 0 })
}

export function getUserFromCookies(): JwtPayload | null {
  const token = cookies().get("token")?.value
  if (!token) return null
  return verifyJwt(token)
}
