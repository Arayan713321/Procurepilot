# ProcurePilot – Procurement Automation Platform

A full‑stack procurement automation platform that streamlines publishing RFPs/RFQs, collecting vendor quotations, and managing the procurement workflow. It includes AI features for vendor evaluation, contract audits, and cost optimization insights.

## Tech Stack
- Frontend: React 18 + Vite + Tailwind CSS
- Backend: Node.js + Express (TypeScript)
- Storage: In‑memory store by default (MongoDB client available but not wired yet)
- AI Provider: Google Gemini

## Features (Implemented)
- RFP lifecycle APIs: create, read, update (`/api/rfps`)
- Vendor management APIs: CRUD (`/api/vendors`)
- Quotation management APIs: list/create and AI evaluation (`/api/quotations`, `/api/quotations/:id/evaluate`)
- Contract management APIs: create/list and AI audit (`/api/contracts`, `/api/contracts/:id/audit`)
- Document library APIs: list, create, and file upload (`/api/documents`, `/api/documents/upload`)
- Activities and notifications (`/api/activities`, `/api/notifications/:userId`)
- AI cost optimization insights (`/api/ai/cost-optimization`)
- Frontend dashboard with metrics, recent RFPs, AI insights, quotation analysis, and contract audit sections

Notes:
- Data persistence currently uses an in‑memory store (`server/storage.ts`). A MongoDB client is initialized when `MONGO_URI` is set, but the storage layer is not yet wired to MongoDB.
- Database schemas in `shared/schema.ts` are typed using Drizzle (Postgres oriented) for strong typing and validation via Zod, but no SQL database is used at runtime.

## Requirements
- Node.js 18+ (recommended LTS)
- pnpm or npm (examples below use npm)
- Google API key for Gemini (to enable AI features)
- Optional: MongoDB connection string (not yet used by storage, see Limitations)

## Getting Started

### 1) Install dependencies
```bash
npm install
```

### 2) Create environment file
Create a `.env` in the project root:
```bash
# Server
PORT=5000

# Optional: MongoDB (client initializes if provided; storage is still in-memory)
MONGO_URI=

# AI configuration (Gemini)
AI_PROVIDER=google
GOOGLE_API_KEY=
# Default model can be changed if desired
GOOGLE_GEMINI_MODEL=gemini-2.0-flash

# Turn off AI completely (optional)
# AI_MODE=off
```

AI behavior:
- If a valid Google key is not provided or `AI_MODE=off`, endpoints return safe fallback JSON so the app still works.

### Quick AI setup (Gemini)
1. Set your Google key in `.env` and ensure `AI_PROVIDER=google`.
2. Start dev server with `npm run dev`.
3. Use the AI endpoints:
   - POST `/api/quotations/:id/evaluate`
   - POST `/api/contracts/:id/audit`
   - GET `/api/ai/cost-optimization`

Test Gemini directly (PowerShell):
```powershell
$env:GOOGLE_API_KEY="YOUR_GEMINI_KEY"
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent" `
  -H "Content-Type: application/json" `
  -H "X-goog-api-key: $env:GOOGLE_API_KEY" `
  -X POST `
  -d '{
    "contents": [
      {
        "parts": [
          {
            "text": "Explain how AI works in a few words"
          }
        ]
      }
    ]
  }'
```

Test Gemini directly (curl):
```bash
export GOOGLE_API_KEY=YOUR_GEMINI_KEY
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent" \
  -H "Content-Type: application/json" \
  -H "X-goog-api-key: $GOOGLE_API_KEY" \
  -X POST \
  -d '{
    "contents": [
      {
        "parts": [
          {
            "text": "Explain how AI works in a few words"
          }
        ]
      }
    ]
  }'
```

### 3) Run in development
This starts the Express API and Vite dev server via the integrated server.
```bash
npm run dev
```
Then open the printed URL (default `http://localhost:5000`).

### 4) Build and run production
```bash
npm run build
npm start
```
The server serves both API and the built client on `PORT` (default 5000).

## Project Scripts
- `npm run dev`: Start dev server (Express + Vite)
- `npm run build`: Build client and bundle server
- `npm start`: Run production server from `dist`
- `npm run check`: Type-check
- `npm run db:push`: Drizzle migration helper (not required for current runtime)

## API Overview
- RFPs: `GET /api/rfps`, `GET /api/rfps/:id`, `POST /api/rfps`, `PUT /api/rfps/:id`
- Vendors: `GET /api/vendors`, `GET /api/vendors/:id`, `POST /api/vendors`, `PUT /api/vendors/:id`
- Quotations: `GET /api/quotations?rfpId=...`, `POST /api/quotations`
  - AI evaluation: `POST /api/quotations/:id/evaluate`
- Contracts: `GET /api/contracts`, `POST /api/contracts`
  - AI audit: `POST /api/contracts/:id/audit`
- Documents: `GET /api/documents`, `POST /api/documents`, `POST /api/documents/upload` (multipart: `file`, `metadata` JSON string)
- Activities: `GET /api/activities`
- Notifications: `GET /api/notifications/:userId`, `PUT /api/notifications/:id/read`
- AI Insights: `GET /api/ai/cost-optimization`

Uploads are served from `/uploads`.

## Frontend
Vite React app lives in `client/` with pages under `client/src/pages/` and components in `client/src/components/`.
- Main dashboard: `client/src/pages/dashboard.tsx`
- AI analytics, contract audit, RFP & vendor management pages are included.

## Limitations and Next Steps
- Persistence: The current storage is in-memory. To persist data, implement a Mongo-backed storage that adheres to `IStorage` in `server/storage.ts`, then swap the exported `storage` to the Mongo implementation.
- Auth: No authentication/authorization is wired yet.
- Drizzle schemas: Provided for typing/validation; not connected to a live SQL database.

## Troubleshooting
- Port issues: Set `PORT` in `.env` to an available port.
- AI errors or quota: The app returns fallback results; check your provider keys and usage.
- Windows PowerShell: Use quotes carefully for JSON strings in upload requests; prefer Postman/Insomnia for multipart testing.

## License
MIT

## Deploy to Vercel (GitHub)

1. Push your repo to GitHub (already done).
2. In Vercel, Import Project from GitHub and select this repository.
3. Settings:
   - Framework Preset: Other
   - Build Command: `npm run build`
   - Output Directory: `dist/public`
   - Root Directory: repository root (contains `vercel.json`)
4. Environment Variables (Project → Settings → Environment Variables):
   - `NODE_ENV=production`
   - `AI_PROVIDER=google`
   - `GOOGLE_API_KEY=YOUR_KEY`
   - (optional) `GOOGLE_GEMINI_MODEL=gemini-2.0-flash`
   - (optional) `MONGO_URI=...` (client initializes; storage remains in-memory)
   - `UPLOAD_DIR=/tmp/uploads` (Vercel ephemeral storage)
5. Deploy. Static client is served from `dist/public` and API lives under `/api/*`.

Notes:
- File uploads on Vercel are stored in ephemeral `/tmp` and may be cleared between deployments. For persistence use a blob/storage service and adapt the upload handler.
- Local production run remains `npm run build && npm start` using Express server.