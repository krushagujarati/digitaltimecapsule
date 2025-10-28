// lib/mongo.ts
// MongoDB connection and GridFS bucket utilities

import { MongoClient, type Db, GridFSBucket } from "mongodb"

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB || "time_capsule"

if (!uri) {
  throw new Error("Missing MONGODB_URI environment variable.")
}

let clientPromise: Promise<MongoClient> | null = null

export async function getClient() {
  if (!clientPromise) {
    const client = new MongoClient(uri)
    clientPromise = client.connect()
  }
  return clientPromise
}

export async function getDb(): Promise<Db> {
  const client = await getClient()
  const db = client.db(dbName)
  // Create indexes once
  await db.collection("users").createIndex({ email: 1 }, { unique: true })
  // GridFS uses its own collections; no need to create indexes here.
  return db
}

export async function getBucket() {
  const db = await getDb()
  // Use a dedicated bucket name for clarity
  return new GridFSBucket(db, { bucketName: "capsules" })
}
