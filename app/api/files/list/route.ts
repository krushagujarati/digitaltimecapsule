// app/api/files/list/route.ts
// Lists user's files and lock status

import { NextResponse } from "next/server"
import { getUserFromCookies } from "@/lib/auth"

export async function GET() {
  const user = getUserFromCookies()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const db = await (await import("@/lib/mongo")).getDb()
  const files = await db
    .collection("capsules.files")
    .find({ "metadata.userId": user.sub })
    .sort({ uploadDate: -1 })
    .toArray()

  return NextResponse.json({ files })
}
