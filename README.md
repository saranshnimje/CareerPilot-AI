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

## Production Deployment

### Architecture

```text
GitHub: saranshnimje/CareerPilot-AI
          |
          | Git integration
          |
    +-----+------+
    |            |
  Vercel       Render
 Frontend     Backend API
    |            |
    +------HTTP--+
                 |
             Neon DB
          PostgreSQL
```

### 1. Neon PostgreSQL Setup

1. Go to https://console.neon.tech and create a new project
2. Project name: `careerpilot-ai`
3. Region: Choose closest to your Render backend region (e.g., `us-east-1` or `eu-central-1`)
3. PostgreSQL version: 16 (or latest)
4. Create a branch named `production`
5. Copy the connection strings:
   - **Pooled connection** (for runtime): `postgresql://user:pass@ep-xxx.region.aws.neon.tech/careerpilot?sslmode=require` → Use as `DATABASE_URL`
   - **Direct connection** (for migrations): `postgresql://user:pass@ep-xxx.region.aws.neon.tech/careerpilot?sslmode=require` → Use as `DIRECT_URL`

### 2. Render Backend Deployment

1. Go to https://dashboard.render.com and create a new Web Service
2. Connect to GitHub: `saranshnimje/CareerPilot-AI`
3. Configuration:
   - **Name**: `careerpilot-backend`
   - **Root Directory**: `backend`
   - **Runtime**: Docker
   - **Dockerfile Path**: `./Dockerfile`
   - **Plan**: Free (or Starter if needed)
4. Environment Variables:
   ```
   DATABASE_URL=<neon-pooled-connection-string>
   DIRECT_URL=<neon-direct-connection-string>
   AUTH_SECRET=<generate-32-byte-random-string>
   AUTH_URL=https://careerpilot-backend.onrender.com
   FRONTEND_URL=https://careerpilot-ai.vercel.app
   NODE_ENV=production
   # Optional AI config
   AI_PROVIDER=openrouter
   AI_BASE_URL=https://openrouter.ai/api/v1
   AI_API_KEY=<your-openrouter-key>
   AI_MODEL=your-model-id
   AI_TIMEOUT_MS=30000
   AI_MAX_TOKENS=2000
   AI_TEMPERATURE=0.4
   ```
5. Health Check Path: `/api/health`
6. Deploy

### 3. Vercel Frontend Deployment

1. Go to https://vercel.com and create a new project
2. Import from GitHub: `saranshnimje/CareerPilot-AI`
3. Configuration:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `pnpm build`
   - **Install Command**: `pnpm install`
   - **Output Directory**: `.next` (default)
4. Environment Variables:
   ```
   NEXT_PUBLIC_API_URL=https://careerpilot-backend.onrender.com
   NEXT_PUBLIC_APP_URL=https://careerpilot-ai.vercel.app
   BACKEND_URL=https://careerpilot-backend.onrender.com
   ```
5. Deploy
6. After deployment, copy the frontend URL and update Render's `FRONTEND_URL` if different

### 4. Post-Deployment Verification

1. **Backend Health**: `curl https://careerpilot-backend.onrender.com/api/health`
   - Should return: `{"status":"ok","databaseConfigured":true,"aiConfigured":false}`
2. **Backend Root**: `curl https://careerpilot-backend.onrender.com/`
   - Should return JSON service info, NOT HTML
3. **Unknown Route**: `curl https://careerpilot-backend.onrender.com/unknown`
   - Should return JSON 404: `{"error":{"code":"NOT_FOUND","message":"API endpoint not found."}}`
4. **Frontend**: Open https://careerpilot-ai.vercel.app
   - Landing page loads
   - Register → Onboarding (7 steps) → Dashboard redirect
   - Login/Logout works
   - No console errors

## Environment Variables

### Backend (`.env`, `.env.local`, `.env.docker`)
- `DATABASE_URL` — PostgreSQL connection string (e.g., `postgresql://postgres:postgres@postgres:5432/careerpilot?schema=public`)
- `AUTH_SECRET` — 32+ char secret for NextAuth JWT signing
- `AUTH_URL` — Backend base URL (e.g., `http://localhost:4000` or `http://backend:4000` in Docker)
- `FRONTEND_URL` — Frontend origin for CORS (e.g., `http://localhost:3000`)
- `AI_PROVIDER`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` — Optional AI config

### Frontend (`frontend/.env.local`, build arg `BACKEND_URL`)
- `NEXT_PUBLIC_API_URL` — Backend API URL for browser calls (e.g., `http://localhost:4000`)
- `BACKEND_URL` — Docker build arg for internal rewrites (e.g., `http://backend:4000`)

## AI Configuration

Provider-independent OpenAI-compatible adapter (`src/server/ai/provider.ts`). Set `AI_PROVIDER`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_TOKENS`, `AI_TEMPERATURE` to use any compatible provider. Leave empty for deterministic fallback mode. OmniRoute is not used.

## Commands

- `pnpm dev` · `pnpm build` · `pnpm lint` · `pnpm typecheck` · `pnpm test` (run in `frontend/` and `backend/` separately)


## Hackathon Tester Account

For hackathon reviewers, a dedicated demo account can be created manually using the registration page. The login page includes a **Fill Hackathon Tester Login** button that fills these credentials automatically.

| Field | Demo value |
|---|---|
| Email | `hackathon.tester@example.com` |
| Password | `CareerPilotDemo@2026` |

**One-time setup (before sharing the app with reviewers):**
1. Open the deployed CareerPilot AI registration page.
2. Register using the exact email and password shown above.
3. Complete any required onboarding steps.
4. Open the login page and click **Fill Hackathon Tester Login** to verify the fields are populated, then sign in.
5. Keep this account limited to non-sensitive demo data. Do not grant it admin privileges or use real personal information.

The credentials are intentionally visible in the public demo UI and README. They are for a dedicated, low-privilege tester account only; never reuse this password for a personal account or any privileged account. The account is not created automatically by deployment.

## Repository

- **GitHub**: https://github.com/saranshnimje/CareerPilot-AI
- **Branch**: `main` (default)

See planning docs: `PROJECT_BLUEPRINT.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `API_SPECIFICATION.md`, `AI_ARCHITECTURE.md`, `SECURITY.md`, `UI_UX_SPECIFICATION.md`, `DEVELOPMENT_ROADMAP.md`.