# CareerPilot AI

"Your Skills. Your Career. Your Roadmap."

AI-powered career development platform for students.

## Phase status
- Phase 1: Planning complete.
- Phase 2: Foundation complete.
- Phase 3: Authentication, user management & onboarding complete.
- Docker: **Three-container split architecture** (Frontend Next.js + Backend Next.js + PostgreSQL) via Docker Compose.

## Architecture (Docker)

| Service | Port | Description |
|---------|------|-------------|
| `frontend` | 3000 | Next.js React app (UI, SSR, client auth via NextAuth/react) |
| `backend`  | 4000 | Next.js API routes (Auth, Profile, Health) + Prisma + PostgreSQL |
| `postgres` | internal | PostgreSQL 16 database (no host port exposed) |

**Networking**: Frontend proxies `/api/*` → `http://backend:4000/api/*` via Next.js rewrites. Backend connects to `postgres:5432` internally.

## Local development
1. Install dependencies: `pnpm install` (in both `frontend/` and `backend/`)
2. Start PostgreSQL: `docker compose up -d postgres`
3. Copy `.env.example` to `.env.local` and `.env` in `backend/`; set `DATABASE_URL` and `AUTH_SECRET`.
4. Run migrations: `cd backend && pnpm db:migrate`
5. Start dev servers:
   - Terminal 1: `cd backend && pnpm dev` → http://localhost:4000
   - Terminal 2: `cd frontend && pnpm dev` → http://localhost:3000

## Docker (production-like, three containers)

Prerequisites: Docker Desktop running.

1. Create `.env.docker` in `backend/` from `.env.example` and set `AUTH_SECRET` (and AI vars if desired).
2. Build and start:
   ```
   docker compose build
   docker compose up -d
   ```
3. Open http://localhost:3000 (frontend)
4. Stop without deleting data:
   ```
   docker compose stop
   ```
   (Use `docker compose down` to remove containers; data volume is preserved. **Never use `-v` or `docker volume rm`.**)
5. Restart:
   ```
   docker compose up -d
   ```
6. View logs:
   ```
   docker compose logs -f frontend
   docker compose logs -f backend
   docker compose logs -f postgres
   ```
7. Inspect status:
   ```
   docker compose ps
   ```

Database persistence: PostgreSQL data is stored in the Docker volume `careerpilotai_careerpilot_pg_data` (external: true). It is preserved across container restarts and rebuilds. Do not run `docker compose down -v` or `docker volume rm`.

## Environment variables

### Backend (`.env`, `.env.local`, `.env.docker`)
- `DATABASE_URL` — PostgreSQL connection string (e.g., `postgresql://postgres:postgres@postgres:5432/careerpilot?schema=public`)
- `AUTH_SECRET` — 32+ char secret for NextAuth JWT signing
- `AUTH_URL` — Backend base URL (e.g., `http://localhost:4000` or `http://backend:4000` in Docker)
- `FRONTEND_URL` — Frontend origin for CORS (e.g., `http://localhost:3000`)
- `AI_PROVIDER`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` — Optional AI config

### Frontend (`frontend/.env.local`, build arg `BACKEND_URL`)
- `NEXT_PUBLIC_API_URL` — Backend API URL for browser calls (e.g., `http://localhost:4000`)
- `BACKEND_URL` — Docker build arg for internal rewrites (e.g., `http://backend:4000`)

## AI configuration
Provider-independent OpenAI-compatible adapter (`src/server/ai/provider.ts`). Set `AI_PROVIDER`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_TOKENS`, `AI_TEMPERATURE` to use any compatible provider. Leave empty for deterministic fallback mode. OmniRoute is not used.

## Commands
- `pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm typecheck` · `pnpm test` (run in `frontend/` and `backend/` separately)

See planning docs: `PROJECT_BLUEPRINT.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `API_SPECIFICATION.md`, `AI_ARCHITECTURE.md`, `SECURITY.md`, `UI_UX_SPECIFICATION.md`, `DEVELOPMENT_ROADMAP.md`.