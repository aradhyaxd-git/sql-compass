# SQL Compass

SQL Compass is a full-stack SQL learning and interview preparation platform featuring an AST-validated PostgreSQL execution sandbox, deterministic reference evaluation, a LangGraph progressive hint tutor, an agentic challenge-generation pipeline, and a native MCP server.

---

## Key Features

- **Curated Interview Curriculum**: 39 progressive challenges across 7 categories covering basic queries, aggregations, multi-table joins, subqueries, window functions (`DENSE_RANK`, `LAG`), set operations (`UNION ALL`), and DML operations (`DELETE ... RETURNING`, `UPDATE ... RETURNING`).
- **AST-Hardened SQL Sandbox**: Query-level AST parsing via `pgsql-ast-parser` (`MAX_QUERY_LENGTH = 4000`). Enforces single-statement execution, 5,000 ms statement timeouts, system table denylists (`pg_stat_activity`, `pg_shadow`, `pg_authid`, etc.), and blocks dangerous functions (`pg_sleep`, `set_config`, file I/O, advisory locks, sequence mutations).
- **Transactional Write Sandbox**: Write and DDL practice statements (`INSERT`, `UPDATE`, `DELETE`, `CREATE TABLE`, `ALTER TABLE`, `CREATE INDEX`, `DROP TABLE`) run inside ephemeral `BEGIN ... ROLLBACK` transactions so users can inspect `RETURNING` outputs without mutating shared tables.
- **Deterministic Reference Judge**: Type-preserving value normalization (`normalizeValue`) and result comparison (`compareResults`) supporting positional matching (`orderMatters: true`) and `O(N)` multiset frequency matching (`orderMatters: false`).
- **LangGraph Pedagogical Hint Engine**: Classifies student mistakes (`ErrorClassEnum`) and delivers 3 progressive hint levels with solution-leak prevention, backed by a 40-case automated evaluation suite (`npm run eval`).
- **Agentic Challenge Generation**: Admin-triggered LangGraph workflow (`compiledGeneratorGraph`) that drafts SQL challenges, validates them against PostgreSQL and LLM solvers, and pauses for human approval before persisting.
- **Native MCP Server**: Exposes sandbox execution and evaluation tools over stdio (`npm run mcp`) for external AI agents.
- **Custom Authentication & 2FA**: JWT session auth (`jsonwebtoken`, `bcryptjs`) supporting email/password, Google OAuth 2.0 (`google-auth-library`), and TOTP 2FA (`otplib`, `qrcode`).
- **Observability & Resource Guards**: Per-user concurrency locking, sliding-window rate limiters, 500-row / 2 MB response payload caps, Winston JSON logging with trace IDs, Prometheus metrics (`/metrics`), and deep readiness checks (`/health/deep`).

---

## Tech Stack

### Frontend (`client/`)
- **Framework**: React 19, TypeScript, React Router v7
- **Bundler**: Vite 7
- **Styling**: Tailwind CSS v4, Lucide React, Sonner
- **Editor**: CodeMirror 6 (`@codemirror/lang-sql`, OneDark theme)
- **State & Networking**: TanStack React Query v5, Axios
- **Animation & UI**: Framer Motion, Recharts, React Flow (`@xyflow/react`), TanStack Table/Virtual
- **Analytics**: Vercel Web Analytics (`@vercel/analytics`)
- **Testing**: Vitest, React Testing Library

### Backend (`backend/`)
- **Runtime**: Node.js 22 LTS, TypeScript, Express.js
- **SQL Parser**: `pgsql-ast-parser`
- **Dual Databases**: `pg` (PostgreSQL execution sandbox), `mongoose` (MongoDB persistence)
- **AI / LangGraph**: `@langchain/langgraph`, `@langchain/groq` (default when `GROQ_API_KEY` is set), `@langchain/google-genai` (`gemini-2.5-flash`)
- **Authentication**: `jsonwebtoken`, `bcryptjs`, `google-auth-library`, `otplib`, `qrcode`, `cookie-parser`
- **Security & Observability**: `express-rate-limit`, `cors`, `zod`, `winston`, Prometheus metrics

### Infrastructure
- **Frontend Hosting**: Vercel (`client/vercel.json`)
- **Backend Hosting**: Render (`render.yaml`)
- **PostgreSQL Sandbox**: Neon Serverless PostgreSQL (or local PostgreSQL)
- **Persistence Store**: MongoDB Atlas (Assignments, Users, Attempts, XP/Streaks)

---

## System Architecture

```
                      +-----------------------------+
                      |   Vercel: React 19 Client   |
                      | CodeMirror 6 + Custom Auth  |
                      +--------------+--------------+
                                     |
                                     | HTTPS / JWT (Cookie or Bearer)
                                     v
                      +-----------------------------+
                      |   Render: Express Backend   |
                      | Security Headers & RateLim  |
                      +--------------+--------------+
                                     |
         +---------------------------+---------------------------+
         |                           |                           |
         v                           v                           v
+------------------+       +-------------------+       +-------------------+
|  AST Sanitizer   |       |    Judge Engine   |       |    Hint Graph     |
| pgsql-ast-parser |       | Result Normalizer |       |  LangGraph Agent  |
+--------+---------+       +---------+---------+       +---------+---------+
         |                           |                           |
         v                           v                           v
+------------------+       +-------------------+       +-------------------+
|  Postgres Pool   |       |   MongoDB Atlas   |       |   Groq / Gemini   |
| RO / Rollback Tx |       |  State & Attempts |       | Safe Hint Output  |
+------------------+       +-------------------+       +-------------------+
```

---

## Local Development Setup

### Prerequisites
- Node.js 20+ (Node.js 22 LTS recommended)
- PostgreSQL (local instance or Neon connection string)
- MongoDB (local instance or MongoDB Atlas URI)
- Google OAuth Client ID/Secret (optional, for Google login)
- Groq API Key or Google Gemini API Key (for AI hints & challenge generation)

### 1. Clone Repository
```bash
git clone https://github.com/aradhyaxd-git/sql-compass.git
cd sql-compass
```

### 2. Configure Backend Environment
Create `backend/.env`:
```env
PORT=6000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

# Authentication & Admin
JWT_SECRET=your_32_plus_char_secret
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=...

# Dual Databases
MONGO_URI=mongodb://localhost:27017/sqlcompass
NEON_DATABASE_URL=postgres://user:password@localhost:5432/sqlcompass_sandbox
SANDBOX_RO_URL=postgres://user:password@localhost:5432/sqlcompass_sandbox

# AI Hint & Generator Engine (Groq is used automatically if GROQ_API_KEY is set)
LLM_PROVIDER=groq
GROQ_API_KEY=gsk_...
GEMINI_API_KEY=AIzaSy...
HINT_CACHE_TTL_SECONDS=600
```

### 3. Configure Frontend Environment
Create `client/.env`:
```env
VITE_API_BASE_URL=
```
Note: In local development, leaving `VITE_API_BASE_URL` empty routes requests through Vite's dev proxy to `http://localhost:6000`.

### 4. Install Dependencies, Seed, Test & Run
```bash
# Backend
cd backend
npm install
npm run build
npm run seed
npm test
npm run eval
npm run dev
```

In a separate terminal:
```bash
# Frontend
cd client
npm install
npm run dev
```
Access the application at `http://localhost:5173`.

---

## Testing & AI Eval Gates

### Unit & Security Tests (11 Suites)
```bash
# Backend suites
cd backend
npm test

# Frontend unit & component suites
cd ../client
npm test
```
1. `sqlSanitizer.test.ts` — AST parsing, single-statement enforcement, denylist blocking
2. `judgeService.test.ts` — Type normalization, ordered vs. unordered multiset matching
3. `hintCacheService.test.ts` — SHA-256 query hashing, TTL expiration, eviction
4. `concurrencyGuard.test.ts` — Per-user single-query locking
5. `dialectLinter.test.ts` — Cross-dialect SQL hints (MySQL/MSSQL → PostgreSQL)
6. `metricsService.test.ts` — Prometheus counter formatting
7. `writeSandbox.test.ts` — Ephemeral `BEGIN ... ROLLBACK` isolation
8. `mcpServer.test.ts` — Native MCP stdio tool endpoints
9. `securityHardening.test.ts` — Malformed cookie resilience, CORS, 2 MB payload budget
10. `authSecurity.test.ts` — JWT session & auth security checks
11. `rateLimiter.test.ts` — Sliding-window rate limiter behavior

### LLM Hint Evaluation Pipeline (40 Cases)
```bash
cd backend
npm run eval
```
Benchmarks `compiledHintGraph` against `evals/hint-cases.jsonl` and enforces CI gates from `evals/baseline.json`:
- **Solution Leak Rate**: `<= 3.0%` (`0.0%` full graph vs. `15.0%` legacy baseline)
- **Level 1 Length Compliance (`<= 3` sentences)**: `>= 95.0%` (`98.0%` full graph vs. `82.0%` legacy)
- **Concept Hit Rate**: `>= 70.0%` (`90.0%` full graph vs. `55.0%` legacy)
- **Latency p95**: `<= 6,000 ms`

---

## Documentation Index

- [Contributing Guide](./CONTRIBUTING.md): Local setup, commit conventions, quality checks, and PR checklist.
- [Architecture Reference](./docs/architecture.md): Dual-DB design, AST sandbox, judge engine, and security hardening.
- [API Reference](./docs/api-reference.md): REST endpoint contracts, auth, rate limits, and responses.
- [Deployment Guide](./docs/deployment.md): Production setup for Vercel, Render, Neon, and MongoDB Atlas.
- [Operations Runbook](./docs/runbook.md): Health checks, metrics, SLOs, and incident response.
- [Interview & System Design Guide](./docs/interview-guide.md): End-to-end walkthroughs, trade-offs, and talking points.

---

## License

This project is licensed under the MIT License.
