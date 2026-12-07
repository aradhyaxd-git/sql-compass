# Interview Preparation & System Design Deep-Dive

This guide prepares you to discuss SQL Compass accurately in technical interviews, system design rounds, and behavioral engineering discussions.

---

## 1. System Design Walkthrough: End-to-End Query Lifecycle

### Question: "Walk me through what happens when a student writes and executes a SQL query."

1. **Client Dispatch**: The user writes SQL in CodeMirror 6 (React 19 + Vite) and submits `POST /api/query/execute` with `{ assignmentId, sql }`. Auth is sent via `httpOnly` cookie (`token` / `__session`) or `Authorization: Bearer <jwt>`.
2. **Gateway & Guards**:
   - `requireAuth` (`auth.ts`) verifies the custom JWT (`verifySessionToken`) and binds `req.userId`.
   - `queryLimiter` enforces **20 queries per 5 minutes** per user using `SlidingWindowMemoryStore`.
   - `acquireExecutionSlot` locks `userKey` in an in-memory `Set` so a user cannot run concurrent queries (`429` if already in flight).
3. **AST Sanitization (`sqlSanitizer.ts`)**:
   - Rejects queries over **4,000 characters**.
   - Parses with `pgsql-ast-parser` and enforces **exactly 1 statement** (`ast.length === 1`).
   - Classifies statements into `read` (`SELECT`, `WITH`, `UNION`, `VALUES`) or `write` (`INSERT`, `UPDATE`, `DELETE`, `CREATE TABLE`, `ALTER TABLE`, `CREATE INDEX`, `DROP TABLE`).
   - Recursively walks the AST to block dangerous functions (`pg_sleep`, `set_config`, file I/O, advisory locks) and system catalogs (`pg_stat_activity`, `pg_shadow`, `pg_authid`).
4. **PostgreSQL Sandbox (`executionService.ts`)**:
   - Read queries run inside `BEGIN READ ONLY` wrapped with `LIMIT 500` and `SET LOCAL statement_timeout = '5000'`, plus `EXPLAIN (FORMAT JSON)` plan extraction.
   - Write queries run inside `BEGIN ... ROLLBACK` with `SET LOCAL statement_timeout = '5000'` so shared tables never mutate.
   - `validateAndFormatResults` caps rows at `500` and aborts if payload size exceeds `2 MB`.
5. **Deterministic Judge & Persistence (`judgeService.ts`)**:
   - Compares student output against the cached reference result using type-preserving normalization (`normalizeValue`) and either positional (`orderMatters: true`) or `O(N)` multiset matching (`orderMatters: false`).
   - Logs the attempt, verdict, and XP/streak updates to **MongoDB** (`attemptService`).

---

## 2. Technical Architectural Trade-Offs

### 2.1. AST Parsing vs. Regular Expressions
- **Problem**: Regex filters are bypassed with inline comments (`DR/**/OP TABLE`), nested subqueries, or whitespace, and trigger false positives on string literals like `'DELETE failed'`.
- **Solution**: `pgsql-ast-parser` converts SQL into a formal AST so we inspect actual statement types, function call nodes, and table reference nodes deterministically.

### 2.2. Dual-Database Isolation (MongoDB + PostgreSQL)
- **Problem**: Running untrusted user SQL on the same database that stores user accounts, 2FA secrets, and XP creates unnecessary blast radius.
- **Solution**: PostgreSQL (`SANDBOX_RO_URL` / `NEON_DATABASE_URL`) is strictly an isolated practice sandbox, while MongoDB stores all application state.

### 2.3. Transaction Rollback Sandboxing
- **Problem**: Allowing students to practice `DELETE` or `UPDATE` on shared tables would corrupt data for other users.
- **Solution**: Write queries run inside `BEGIN ... ROLLBACK` with `RETURNING` (or optional `verificationSql` inside the same transaction), showing exact affected rows while guaranteeing zero persistent side effects.

### 2.4. In-Memory Stores vs. External Redis
- **Trade-off**: Hint caching, reference result caching, concurrency locks, and sliding-window rate limits use in-memory `Map`/`Set` structures for zero-dependency single-instance hosting on Render (`< 0.1 ms` lookup). To scale horizontally across multiple instances, these would be swapped behind an adapter to Redis.

---

## 3. Behavioral & Engineering Talking Points

### Story 1: Preventing Server Memory Exhaustion
- **Situation**: Queries like `SELECT repeat('A', 40000000)` or large `RETURNING *` outputs can bypass row limits and spike Node.js RSS memory on a 512 MB container.
- **Action**: Built `validateAndFormatResults` to track accumulated byte sizes row-by-row and abort cleanly above `2 MB` or `500` rows.
- **Result**: Predictable memory footprint under arbitrary student queries.

### Story 2: Malformed Cookie Crash Resilience
- **Situation**: Malformed URL-encoded cookies (`%E0%A4%A`) can throw an unhandled `URIError` in `decodeURIComponent`.
- **Action**: Wrapped cookie decoding in `extractAuthToken` (`auth.ts`) in `try/catch`, falling back cleanly to `401 Unauthorized`, and added process-level `unhandledRejection` / `uncaughtException` handlers in `server.ts`.
- **Result**: Zero process crashes under malformed auth headers/cookies, verified in `securityHardening.test.ts`.

### Story 3: Driving Hint Leak Rate from 15% to 0% with Evals
- **Situation**: Single-prompt LLM hints frequently leaked the reference SQL query (`15.0%` leak rate in legacy baseline).
- **Action**: Built a 3-tier LangGraph state machine (`compiledHintGraph`) with a leak guard and a 40-case automated eval suite (`evals/runner.ts`) gating leak rate (`<= 3.0%`), Level 1 sentence length (`>= 95.0%`), and concept hit rate (`>= 70.0%`).
- **Result**: Achieved `0.0%` leak rate, `98.0%` length compliance, and `90.0%` concept hit rate in `baseline.json`.
