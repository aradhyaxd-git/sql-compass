# API Reference Documentation

## Overview

The SQL Compass API is a RESTful service built with Express.js and TypeScript. It executes user SQL inside an AST-validated PostgreSQL sandbox, grades results deterministically against reference queries, serves progressive AI hints via LangGraph, and persists user accounts, assignments, XP, and attempt logs in MongoDB.

- **Default Local Base URL**: `http://localhost:6000/api`
- **Default Production Base URL**: `https://<render-service-name>.onrender.com/api`

---

## Authentication & Headers

Protected endpoints require a custom JWT session token (`jsonwebtoken`) passed either via `httpOnly` cookie (`token` or `__session`) or the `Authorization` header:

```http
Authorization: Bearer <session_jwt>
```

Authentication (`backend/src/middleware/auth.ts`) supports:
- Email/password registration and login (`bcryptjs`)
- Google OAuth 2.0 (`google-auth-library`)
- TOTP 2FA setup & verification (`otplib`, `qrcode`)
- Safe cookie decoding resilient against malformed URI encoding

### Security Headers
Every HTTP response includes:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` (production only)

### Standard Response Structure
- **Success**: `{ "success": true, "data": { ... } }`
- **Error**: `{ "success": false, "message": "...", "hint": "Optional dialect hint" }`

---

## Rate Limiting & Concurrency Controls

| Endpoint | Target | Limit | Window | Store |
|---|---|---|---|---|
| Global (all routes) | IP address | 100 requests | 15 minutes | `SlidingWindowMemoryStore` |
| `POST /api/query/execute` | User ID (or IP) | 20 executions | 5 minutes | `SlidingWindowMemoryStore` |
| `POST /api/hints` | User ID (or IP) | 10 hints | 10 minutes | `SlidingWindowMemoryStore` |
| Active Execution Guard | User ID (or IP) | 1 concurrent query | Lock duration | In-memory `Set` |

---

## Endpoints

### 1. Authentication (`/api/auth`)

- `GET /api/auth/google/url` — Generate Google OAuth consent URL
- `POST /api/auth/google/callback` — Exchange Google OAuth code for session
- `POST /api/auth/register` — Register with email/password
- `POST /api/auth/login` — Email/password login (returns 2FA challenge if enabled)
- `POST /api/auth/set-username` — Complete username onboarding
- `POST /api/auth/2fa/login` — Verify TOTP code during login
- `POST /api/auth/2fa/setup` *(Auth required)* — Generate TOTP secret & QR code
- `POST /api/auth/2fa/confirm` *(Auth required)* — Enable 2FA with TOTP verification
- `POST /api/auth/2fa/setup-confirm` — Confirm 2FA setup during challenge flow
- `POST /api/auth/forgot-password` — Request password reset
- `POST /api/auth/reset-password` — Reset password with token
- `GET /api/auth/me` *(Auth required)* — Get current authenticated user
- `POST /api/auth/logout` — Clear session cookie

---

### 2. Assignments (`/api/assignments`)

- `GET /api/assignments` *(Optional Auth)* — List all 39 curriculum challenges.
- `GET /api/assignments/:id` *(Optional Auth)* — Fetch a single assignment by MongoDB ObjectId.
- `GET /api/assignments/:id/schema` *(Optional Auth)* — Fetch PostgreSQL column metadata and sample rows for the assignment's tables.

---

### 3. Query Execution & Evaluation (`/api/query`)

#### `POST /api/query/execute`
Executes a SQL statement inside the AST-validated PostgreSQL sandbox, grades it against the reference query, and records the attempt in MongoDB.

- **Authentication**: Required
- **Rate Limit**: 20 requests per 5 minutes per user
- **Safety Constraints**:
  - Query length capped at **4,000 characters** (`MAX_QUERY_LENGTH`).
  - Single-statement enforcement via `pgsql-ast-parser`.
  - Restricted functions (`pg_sleep`, `set_config`, file I/O, etc.) and system tables (`pg_stat_activity`, `pg_shadow`, `pg_authid`, etc.) blocked.
  - Write/DDL statements run inside ephemeral `BEGIN ... ROLLBACK` transactions.
  - Results capped at **500 rows** and **2 MB** memory payload budget.

**Request Body**:
```json
{
  "assignmentId": "6718a2bc5f1234567890abcd",
  "sql": "SELECT e1.name AS \"Employee\" FROM employees e1 JOIN employees e2 ON e1.manager_id = e2.id WHERE e1.salary > e2.salary"
}
```

**Success Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "columns": ["Employee"],
    "rows": [{ "Employee": "Joe" }],
    "rawTuples": [["Joe"]],
    "rowCount": 1,
    "duration": 18,
    "verdict": {
      "correct": true,
      "reason": "match",
      "message": "Correct! Your query produced the expected results."
    },
    "xpEarned": 25
  }
}
```

---

### 4. Pedagogical Hints (`/api/hints`)

#### `POST /api/hints`
Generates progressive, contextual AI hints using `compiledHintGraph` (LangGraph + Groq/Gemini).

- **Authentication**: Required
- **Rate Limit**: 10 requests per 10 minutes per user
- **Input Cap**: `currentQuery` capped at 4,000 characters.
- **Cache**: 10-minute in-memory TTL keyed by assignment, query hash, and level.

**Request Body**:
```json
{
  "assignmentId": "6718a2bc5f1234567890abcd",
  "currentQuery": "SELECT name FROM employees WHERE salary > 50000",
  "level": 1
}
```

---

### 5. User Profile & Flight Log (`/api/profile`)

- `GET /api/profile/stats` *(Auth required)* — Aggregated XP, level, accuracy, solve count, and streak days.
- `GET /api/profile/attempts` *(Auth required)* — Paginated attempt history (`assignmentId` optional filter, `limit` 1–100).

---

### 6. Admin Challenge Generation (`/api/admin`)

- `POST /api/admin/assignments/generate` *(Auth + Admin required)* — Triggers `compiledGeneratorGraph` to draft `1–5` challenges for a topic, difficulty, and table set, verified against PostgreSQL and LLM solvers.
- `POST /api/admin/assignments/generate/:runId/resume` *(Auth + Admin required)* — Resumes an interrupted generation run (`Command({ resume: { approved } })`) to approve and persist generated challenges.

---

### 7. Health & Observability

- `GET /health` — Fast public liveness probe (`200 OK`, no DB connection acquired).
- `GET /health/deep` — Deep readiness check testing PostgreSQL and MongoDB (`200 OK` or `503 Service Unavailable`).
- `GET /metrics` — Prometheus text format metrics (`sqlcompass_http_requests_total`, `sqlcompass_query_executions_total`, `sqlcompass_query_success_total`, `sqlcompass_query_error_total`, `sqlcompass_concurrency_rejected_total`, `sqlcompass_verdicts_correct_total`, `sqlcompass_verdicts_incorrect_total`, `sqlcompass_hints_total`, `sqlcompass_hints_cached_total`).
