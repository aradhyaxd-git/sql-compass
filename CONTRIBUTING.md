# Contributing to SQL Compass

Thank you for your interest in contributing to **SQL Compass**. Whether you are fixing a bug, adding a SQL challenge, improving the UI, or sharpening documentation, this guide covers everything you need to get started.

---

## Code of Conduct

Be respectful, constructive, and clear in issues, reviews, and pull requests. Critique the code, never the contributor.

---

## Prerequisites

- **Node.js** 20+ (Node.js 22 LTS recommended)
- **PostgreSQL** 16 (local instance or [Neon](https://neon.tech) connection string)
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Google Gemini API key** (optional — only needed to test live LLM hint generation)

---

## Local Setup

1. **Fork and clone the repository**
   ```bash
   git clone https://github.com/<your-username>/sql-compass.git
   cd sql-compass
   ```

2. **Install dependencies and configure environment**
   - Follow the environment variable examples in [README.md](./README.md#local-development-setup) to create `backend/.env` and `client/.env`.
   - Never commit `.env` files, API keys, or local credentials.

3. **Start the backend**
   ```bash
   cd backend
   npm install
   npm run build
   npm run seed   # Seeds the 39 PostgreSQL challenges
   npm run dev
   ```

4. **Start the frontend** (in a second terminal)
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

---

## Branching & Commit Conventions

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/short-description
   ```
2. Use [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat(scope): ...` for new features
   - `fix(scope): ...` for bug fixes
   - `docs: ...` for documentation updates
   - `refactor(scope): ...` for non-behavioral refactors
   - `test(scope): ...` for tests
   - `chore(scope): ...` for maintenance / cleanup
3. Keep pull requests focused and atomic — avoid mixing unrelated refactors with bug fixes.

---

## Quality Checks

Run these before opening a pull request:

### Backend (`backend/`)
```bash
npm run build   # TypeScript compilation check
npm test        # Runs all 11 backend test suites
```

### Frontend (`client/`)
```bash
npm test        # Vitest + React Testing Library
npm run build   # tsc && vite build
```

When changing UI components, also verify:
- Both **dark** (`#09090B`) and **cream light** (`#F5F3EE`) themes use semantic CSS tokens from `client/src/styles/index.css`.
- Animations respect `prefers-reduced-motion` (`useReducedMotion()`).
- Interactive controls have accessible labels and visible keyboard focus states.

---

## Security Guidelines

- Do **not** weaken the AST sanitizer (`backend/src/services/sqlSanitizer.ts`), statement timeouts, row caps, or ephemeral transaction rollbacks.
- Do **not** expose reference SQL answers in API responses or hint outputs.
- Please report security vulnerabilities privately to the repository maintainers rather than opening a public issue.

---

## Pull Request Checklist

- [ ] Branch is up to date with `main`.
- [ ] `npm --prefix backend run build && npm --prefix backend test` passes.
- [ ] `npm --prefix client test && npm --prefix client run build` passes.
- [ ] UI changes verified in both **dark** and **light** themes (include screenshots for visual PRs).
- [ ] Documentation updated if behavior, scripts, or environment variables changed.
- [ ] No `.env` files, secrets, or unrelated local files staged.

---

## License

By contributing to SQL Compass, you agree that your contributions will be licensed under the same MIT License as the project.
