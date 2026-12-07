# Operations & Incident Runbook

This runbook guides engineers through operating, diagnosing, monitoring, and resolving production incidents on SQL Compass.

---

## 1. System Overview & SLO Targets

- **API Availability**: >= 99.9% monthly uptime
- **Database Statement Timeout**: `5,000 ms` hard limit per sandbox query (`SET LOCAL statement_timeout = '5000'`)
- **Result Row & Memory Budget**: Strictly capped at `500` rows and `2 MB` payload per execution (`validateAndFormatResults`)
- **Query Input Cap**: `4,000` characters (`MAX_QUERY_LENGTH`)

---

## 2. Health & Diagnostic Endpoints

- **`GET /health`**: Fast public liveness probe (`200 OK`, no DB connection acquired).
- **`GET /health/deep`**: Readiness probe verifying live PostgreSQL (`sandboxPool`) and MongoDB (`mongoose.connection.readyState === 1`) connectivity (`200 OK` or `503 Service Unavailable`).
- **`GET /metrics`**: Prometheus text metrics endpoint (`sqlcompass_concurrency_rejected_total`, `sqlcompass_query_error_total`, `sqlcompass_hints_cached_total`, `sqlcompass_hints_total`, etc.).

---

## 3. Automated Test Suites & Eval Gates

Always run tests and evals before releasing or after environment changes:

```bash
cd backend
npm test
npm run eval
```

- `npm test` runs all 11 verification suites: `sqlSanitizer`, `judgeService`, `hintCacheService`, `concurrencyGuard`, `dialectLinter`, `metricsService`, `writeSandbox`, `mcpServer`, `securityHardening`, `authSecurity`, and `rateLimiter`.
- `npm run eval` runs the 40-case `evals/runner.ts` benchmark against `evals/baseline.json` CI gates (`leakRateGate: 0.03`, `lengthComplianceGate: 0.95`, `conceptHitRateGate: 0.70`, `p95LatencyMsGate: 6000`).

---

## 4. Incident Response Procedures

### 4.1. Postgres Connection Pool Starvation
- **Symptoms**: Queries timing out waiting for a pool connection (`max: 10` in `backend/src/config/db.postgres.ts`).
- **Remediation**:
  1. Confirm `SET LOCAL statement_timeout = '5000'` is active in `executionService.ts`.
  2. Check active connections in Neon/Postgres (`SELECT count(*), state FROM pg_stat_activity GROUP BY state;`).

### 4.2. LLM Provider Quota or Timeout Errors (Groq / Gemini)
- **Symptoms**: Hint generation falls back or logs `llm_error` / HTTP 429.
- **Mitigation**:
  1. `hintCacheService.ts` absorbs repeated queries (verify `HINT_CACHE_TTL_SECONDS >= 600`).
  2. Switch `LLM_PROVIDER` (`groq` vs. `gemini`) or rotate `GROQ_API_KEY` / `GEMINI_API_KEY` in Render environment settings.

### 4.3. High Server RSS Memory Usage
- **Guards in Place**:
  - `validateAndFormatResults` enforces a `2 MB` hard cap and `500`-row limit.
  - `MAX_QUERY_LENGTH` caps SQL inputs at `4,000` characters.
  - `model.ts` caps LLM completions at `512` tokens (`maxTokens` / `maxOutputTokens`).
  - `SlidingWindowMemoryStore` and `hintCacheService` bound in-memory cache sizes.

### 4.4. Malformed Authentication Tokens or Cookies
- **Behavior**: `extractAuthToken` in `backend/src/middleware/auth.ts` wraps `decodeURIComponent` in `try/catch` and `verifySessionToken` catches invalid/expired JWTs, returning `401 Unauthorized` without crashing the Express process.
