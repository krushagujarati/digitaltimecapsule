import { MongoClient, GridFSBucket } from "mongodb"
import { MONGODB_URI } from "./env.js"

let client
let db
let bucket

export async function connectDB() {
  if (db) return { client, db, bucket }
  client = new MongoClient(MONGODB_URI)
  await client.connect()
  db = client.db() // default DB from URI
  bucket = new GridFSBucket(db, { bucketName: "files" })

  // Create recommended indexes
  await db.collection("users").createIndex({ email: 1 }, { unique: true })
  // GridFS stores files in files.files and files.chunks; metadata lives on files.files
  await db.collection("files.files").createIndex({ "metadata.userId": 1, uploadDate: -1 })
  await db.collection("files.files").createIndex({ "metadata.unlockAt": 1 })
  await db.collection("activities").createIndex({ userId: 1, createdAt: -1 })

  return { client, db, bucket }
}

export function getDB() {
  if (!db) throw new Error("DB not connected yet")
  return { client, db, bucket }
}
