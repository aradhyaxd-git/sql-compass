# Production Deployment Guide

This guide details deploying SQL Compass to production using **Vercel** (React frontend), **Render** (Express backend), **Neon** (PostgreSQL sandbox), and **MongoDB Atlas** (persistent storage).

---

## 1. Architecture & Deployment Matrix

| Component | Target Platform | Runtime / Tier | Primary Configuration |
|---|---|---|---|
| Frontend (`client/`) | Vercel | Static SPA | `client/vercel.json`, Vite Build |
| Backend (`backend/`) | Render | Node.js 22 LTS Web Service | `render.yaml` or Render Dashboard |
| Practice SQL Sandbox | Neon / PostgreSQL | PostgreSQL 16 | `SANDBOX_RO_URL` / `NEON_DATABASE_URL` |
| Persistence Store | MongoDB Atlas | M0+ Replica Set | `MONGO_URI` |
| Authentication | Custom JWT + Google OAuth + 2FA | `jsonwebtoken`, `otplib` | `JWT_SECRET`, `GOOGLE_CLIENT_ID/SECRET` |
| AI Pedagogy & Gen | Groq / Google Gemini | LangGraph + LLM API | `GROQ_API_KEY` or `GEMINI_API_KEY` |

---

## 2. Pre-Deployment Checklist

1. **Database Provisioning**:
   - MongoDB Atlas cluster created with network access configured for Render.
   - Neon PostgreSQL database created (`sqlcompass_sandbox`).
2. **Google OAuth 2.0 (Optional for Google Sign-In)**:
   - Create an OAuth 2.0 Web Application in Google Cloud Console.
   - Add authorized redirect URIs for `http://localhost:5173/auth` and `https://<your-vercel-domain>.vercel.app/auth`.
   - Save `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
3. **Secrets & Keys**:
   - `JWT_SECRET`: Random 32+ character string.
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Admin login credentials.
   - `GROQ_API_KEY` (default if set) and/or `GEMINI_API_KEY`.

---

## 3. Database Setup & Seeding

### 3.1. Seed MongoDB Assignments
Run the automated seed script to populate MongoDB with the 39 curriculum challenges (each reference query is validated against PostgreSQL before insertion):

```bash
cd backend
MONGO_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/sqlcompass?retryWrites=true&w=majority" \
NEON_DATABASE_URL="postgres://<user>:<password>@<endpoint>.neon.tech/sqlcompass_sandbox?sslmode=require" \
npm run seed
```

---

## 4. Backend Deployment (Render)

1. On Render, create a **Web Service** connected to `aradhyaxd-git/sql-compass` (or use `render.yaml`).
2. Configure:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
3. Set **Environment Variables**:
   ```env
   NODE_ENV=production
   CLIENT_ORIGIN=https://<your-vercel-domain>.vercel.app
   JWT_SECRET=<32+_char_secret>
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=...
   MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/sqlcompass?retryWrites=true&w=majority
   NEON_DATABASE_URL=postgres://<user>:<password>@<neon-host>/sqlcompass_sandbox?sslmode=require
   SANDBOX_RO_URL=postgres://<user>:<password>@<neon-host>/sqlcompass_sandbox?sslmode=require
   PG_REJECT_UNAUTHORIZED=true
   LLM_PROVIDER=groq
   GROQ_API_KEY=gsk_...
   GEMINI_API_KEY=AIzaSy...
   HINT_CACHE_TTL_SECONDS=600
   ```

---

## 5. Frontend Deployment (Vercel)

1. Import `aradhyaxd-git/sql-compass` on Vercel.
2. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set **Environment Variables**:
   ```env
   VITE_API_BASE_URL=https://<your-render-service>.onrender.com
   ```
4. SPA routing rewrites are handled by `client/vercel.json`.

---

## 6. Post-Deployment Verification

```bash
# 1. Deep dependency health check (Postgres + MongoDB)
curl -i https://<your-render-service>.onrender.com/health/deep

# 2. Prometheus metrics check
curl -i https://<your-render-service>.onrender.com/metrics

# 3. CORS preflight check
curl -i -X OPTIONS https://<your-render-service>.onrender.com/api/assignments \
  -H "Origin: https://<your-vercel-domain>.vercel.app" \
  -H "Access-Control-Request-Method: GET"
```
