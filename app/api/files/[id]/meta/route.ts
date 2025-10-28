// app/api/files/[id]/meta/route.ts
// Optional metadata endpoint for analytics or detail view

import { NextResponse, type NextRequest } from "next/server"
import { ObjectId } from "mongodb"
import { getDb } from "@/lib/mongo"
import { getUserFromCookies } from "@/lib/auth"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUserFromCookies()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const _id = new ObjectId(params.id)
  const db = await getDb()
  const fileDoc = await db.collection("capsules.files").findOne({ _id })
  if (!fileDoc) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (fileDoc.metadata?.userId !== user.sub) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  return NextResponse.json({ file: fileDoc })
}
