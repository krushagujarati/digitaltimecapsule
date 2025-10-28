# Digital Time Capsule (MERN)

Secure time-locked file storage using MongoDB GridFS with AES-256-GCM encryption, JWT auth, and a React dashboard.

## Features
- AES-256-GCM encryption at rest (per-file IV, auth tag)
- MongoDB GridFS for large file storage
- Unlock date: files are only accessible after the configured time
- JWT auth in httpOnly cookies
- Activity logs (upload/download/access attempts)
- React frontend with login/signup, drag-and-drop upload, date picker, file table, and logs
- Basic indexes for performance; notes for sharding

## Monorepo Structure
- `backend/` Node.js + Express API
- `frontend/` Vite + React app

## Quick Start

1) Backend
- Copy backend/.env.example to backend/.env and fill values:
  - MONGODB_URI, JWT_SECRET, ENCRYPTION_KEY (32-byte key base64), CORS_ORIGIN
- Install and run:
  - cd backend
  - npm install
  - npm run dev
- Server runs at http://localhost:4000

2) Frontend
- Create `frontend/.env` (or use `.env.example`) to point the UI at your backend:
  - VITE_API_BASE_URL=http://localhost:4000
- Update `frontend/src/api/axios.js` BASE_URL to your backend URL if needed (defaults to http://localhost:4000)
- Install and run:
  - cd frontend
  - npm install
  - npm run dev
- App runs at http://localhost:5173

## Environment Variables

See `backend/.env.example`.

Important:
- ENCRYPTION_KEY must be a 32-byte key, base64-encoded. Example to generate:
  - Node REPL: `require('crypto').randomBytes(32).toString('base64')`

## Security Notes
- Files are encrypted with AES-256-GCM; IV is per-file, authTag stored with metadata.
- JWT is set as httpOnly cookie; CORS is restricted and credentials are used.
- Download is refused (403) until the unlock date has passed.

## Scalability Notes
- Use MongoDB Atlas with proper cluster tier and GridFSBucket storage.
- Suggested indexes are created on user email, file metadata.userId, metadata.unlockAt, and uploadDate.
- Consider S3 or cloud storage integration by replacing GridFS with a streaming encrypt-and-upload adapter.
