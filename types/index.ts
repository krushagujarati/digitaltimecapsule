// types/index.ts

export type UserDoc = {
  _id: any
  email: string
  passwordHash: string
  createdAt: Date
}

export type CapsuleFile = {
  _id: any
  filename: string
  length: number
  uploadDate: Date
  contentType?: string
  metadata: {
    userId: string
    unlockAt: string // ISO
    iv: string // base64
    authTag: string // base64
    sizeOriginal: number
    filenameOriginal: string
    contentTypeOriginal: string
    createdAt: string // ISO
  }
}
