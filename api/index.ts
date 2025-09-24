import type { VercelRequest, VercelResponse } from '@vercel/node';
import express, { type Request, type Response, type NextFunction } from 'express';
import { registerRoutes } from '../server/routes';
import { getMongoClient } from '../server/db';
import path from 'path';
import fs from 'fs';

// Create a single Express app instance reused across invocations
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Configure uploads directory for Vercel tmp (or custom via env)
const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  try { fs.mkdirSync(uploadDir, { recursive: true }); } catch {}
}
app.use('/uploads', express.static(uploadDir));

// Initialize Mongo if configured (best-effort; ignore failures)
(async () => {
  if (process.env.MONGO_URI) {
    try { await getMongoClient(); } catch {}
  }
})();

// Register routes and attach to a lightweight server adapter
let routesRegistered = false;
async function ensureRoutes() {
  if (!routesRegistered) {
    // registerRoutes expects an Express instance and returns an http.Server,
    // but on Vercel we just need routes mounted on the Express app.
    await registerRoutes(app as any);
    routesRegistered = true;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await ensureRoutes();
  const expressReq = req as unknown as Request;
  const expressRes = res as unknown as Response;
  (app as any)(expressReq, expressRes, ((err?: any) => {
    if (err) {
      const status = err?.status || 500;
      expressRes.status(status).json({ message: err?.message || 'Internal Server Error' });
    }
  }) as NextFunction);
}
