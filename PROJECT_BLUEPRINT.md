# CareerPilot AI — Project Blueprint (Phase 1)

> Status: Phase 1 — Planning only. No application code has been implemented yet.
> This document is the master blueprint. Implementation begins only after explicit approval.

---

## 1. Repository Audit

### 1.1 Existing workspace state
- Working directory: `C:\Users\sonam\OneDrive\Desktop\CAREERPILOT AI`
- The directory is **completely empty**: 0 files, 0 folders.
- Not a git repository (no `.git`).
- No `package.json`, no framework scaffolding, no source code, no configuration.
- No existing environment files, no migrations, no tests.

Conclusion: This is a **greenfield** project. There is no reusable code to preserve. Phase 1 produces planning artifacts only; no files will be overwritten.

### 1.2 Local tooling discovered
| Tool | Version / State | Notes |
|---|---|---|
| Node.js | v24.22.3 | Very new LTS-ish; Next.js 15 supports Node 18.18+. Risk: some ecosystem packages may lag. Pin Node 20 LTS in docs as the recommended runtime; Node 24 should still work but verify in Phase 2. |
| npm | 11.4.2 | Available. |
| pnpm | 9.15.4 | Available; preferred for lockfile determinism. |
| git | 2.54.0 | Available. |
| Docker | 29.9.3 (daemon not running) | Can run Postgres locally once daemon started. |
| PostgreSQL server | Not installed (only EnterpriseDB replication server present) | Use Docker for local Postgres in dev, or a free hosted Postgres for testing. |
| psql client | Not on PATH | Use Prisma CLI / Docker exec for DB access. |
| Python | Not installed | Not needed; stack is Node/TS. |
| yarn | Not installed | Use pnpm. |
| LM Studio | Not installed | No local LLM server. |
| Ollama | Not installed | No local LLM server. |
| OmniRoute | 3.8.53 (local AI router) | Detected during environment inspection only. **Not used** in this project. OpenRouter is the configured cloud provider. |
| Visual Studio / .NET / MSBuild | Installed | Not relevant to this stack. |

### 1.3 Environment variables
- `DATABASE_URL`: empty
- No AI provider keys present (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, etc.): empty
- `NODE_ENV`: empty

Implication: The application must boot and remain usable with **no AI provider configured** and **no database URL** only in the sense that local dev will set them; production requires them. AI features must degrade gracefully to deterministic fallback data.

### 1.4 Reusable code
None. Greenfield.

### 1.5 Missing infrastructure
- Application scaffold (Next.js, TS, Tailwind, shadcn/ui).
- Database (PostgreSQL) + Prisma schema/migrations.
- Authentication (Auth.js).
- AI provider adapter.
- Testing setup (Vitest, Playwright).
- CI/CD (optional for hackathon).
- Seed data (careers, skills, questions, resources, projects).

---

## 2. Product Vision

CareerPilot AI is an AI-powered career development companion for students (college/university/engineering/CS/diploma/fresh graduates/beginners). It turns a student profile into a structured, adaptive career journey:

PROFILE → CAREER DISCOVERY → SKILL ASSESSMENT → SKILL GAP ANALYSIS → PERSONALIZED ROADMAP → PROJECT RECOMMENDATIONS → PROGRESS TRACKING → INTERVIEW PREP → CAREER READINESS

Every module reads and writes the same student context. Recommendations must be explainable.

Tagline: "Your Skills. Your Career. Your Roadmap."

---

## 3. Target Users
- College/university students (all years).
- Engineering/CS students.
- Diploma students.
- Fresh graduates.
- Beginners entering tech.
- Students preparing for internships/placements.

---

## 4. Complete User Journey (Happy Path)
1. Register → verify email (if configured) → login.
2. Multi-step onboarding (education, skills, interests, availability, goals).
3. View dashboard with profile completion + next best action.
4. Explore careers, compare, select target career.
5. Take skill assessment for selected career.
6. View skill gap dashboard (strengths, missing, partial).
7. Generate personalized roadmap (duration + weekly hours).
8. Open tasks, mark progress, view resources.
9. Discover recommended projects, start/track.
10. Use AI companion for guidance.
11. Interview prep + mock interviews.
12. Track analytics, readiness indicator, achievements.

---

## 5. Functional Modules (A–L)
See `REQUIREMENTS.md` for full functional requirements. Summary:

- A. Authentication & User Management
- B. Student Onboarding & Profile
- C. Career Discovery Engine
- D. Technical Skill Assessment Engine
- E. AI Skill Gap Analysis
- F. Personalized AI Learning Roadmap Engine
- G. Learning Resource Recommendation
- H. Practical Project Recommendation Engine
- I. Progress Tracking & Analytics
- J. Interview & Career Preparation
- K. AI Career Companion
- L. Notifications & Reminders

Innovative differentiators:
- Career Readiness Indicator (explainable)
- Adaptive Learning Intelligence
- Skill Evidence Portfolio
- Career Comparison
- Next Best Action engine

---

## 6. Recommended Technology Stack

### Frontend
- Next.js 15 (App Router) + React 19 + TypeScript (strict).
- Tailwind CSS + shadcn/ui + Radix primitives.
- Lucide icons.
- Recharts for analytics.
- React Hook Form + Zod for forms.
- next-themes for light/dark.

### Backend
- Next.js Route Handlers + Server Actions (only for mutations where appropriate).
- Service layer in `src/server/services`.
- Zod validation at all boundaries.
- Auth.js (NextAuth v5) with credentials provider + bcrypt password hashing.
- Prisma ORM.

### Database
- PostgreSQL (portable). Prisma migrations.

### AI
- Provider-independent adapter supporting OpenAI-compatible endpoints (OpenAI, Groq, Gemini via OpenAI-compat, local Ollama). Configurable via env. Structured outputs via Zod. Deterministic fallback data when unconfigured. Initial configured provider: OpenRouter.

### Testing
- Vitest (unit/integration) + Testing Library.
- Playwright (E2E).

### Quality
- ESLint (next config) + Prettier + TypeScript strict.

### Why these choices
- Single deployable Next.js app reduces infra complexity for hackathon.
- PostgreSQL is portable across providers; Prisma keeps migrations portable.
- Auth.js is mature and supports credentials + OAuth later.
- OpenAI-compatible adapter lets us swap providers (Groq free tier, Gemini free tier, local Ollama, OpenRouter) without code changes — critical for zero-budget.
- Zod everywhere gives runtime safety for AI output and API input.

---

## 7. System Architecture (high level)

```
Browser (React/Next.js client components)
   │
   ▼
Next.js App Router (Server Components + Route Handlers)
   │
   ├── Auth.js (session/JWT, server-side verification)
   ├── Service Layer (business logic, ownership checks)
   │     ├── CareerService
   │     ├── AssessmentService
   │     ├── SkillGapService
   │     ├── RoadmapService
   │     ├── ProjectService
   │     ├── ProgressService
   │     ├── InterviewService
   │     ├── CompanionService
   │     └── NextBestActionService
   ├── AI Adapter Layer (provider abstraction)
   │     ├── CareerRecommendationService
   │     ├── SkillAnalysisService
   │     ├── RoadmapGenerationService
   │     ├── ProjectRecommendationService
   │     ├── InterviewFeedbackService
   │     └── CareerCompanionService
   │
   ▼
Prisma ORM → PostgreSQL
```

All authorization and business logic execute server-side. Frontend is untrusted.

See `ARCHITECTURE.md`, `AI_ARCHITECTURE.md`, `SECURITY.md`.

---

## 8. Project Folder Structure (proposed)

```
careerpilot-ai/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed/
│       ├── careers.ts
│       ├── skills.ts
│       ├── questions.ts
│       ├── resources.ts
│       └── projects.ts
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx                 # landing
│   │   │   ├── features/page.tsx
│   │   │   ├── how-it-works/page.tsx
│   │   │   ├── careers/page.tsx         # public career categories
│   │   │   ├── about/page.tsx
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (app)/
│   │   │   ├── layout.tsx               # authenticated shell
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── profile/page.tsx
│   │   │   ├── careers/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── [slug]/page.tsx
│   │   │   │   └── compare/page.tsx
│   │   │   ├── assessments/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── [id]/page.tsx
│   │   │   │   └── results/[attemptId]/page.tsx
│   │   │   ├── skill-gap/page.tsx
│   │   │   ├── roadmap/
│   │   │   │   ├── page.tsx
│   │   │   │   └── tasks/[taskId]/page.tsx
│   │   │   ├── resources/page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── [id]/page.tsx
│   │   │   │   └── mine/page.tsx
│   │   │   ├── analytics/page.tsx
│   │   │   ├── interview/
│   │   │   │   ├── page.tsx
│   │   │   │   └── mock/page.tsx
│   │   │   ├── companion/page.tsx
│   │   │   ├── notifications/page.tsx
│   │   │   └── settings/page.tsx
│   │   ├── onboarding/
│   │   │   └── page.tsx
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── profile/route.ts
│   │   │   ├── careers/route.ts
│   │   │   ├── assessments/...
│   │   │   ├── roadmap/...
│   │   │   ├── projects/...
│   │   │   ├── analytics/...
│   │   │   ├── interview/...
│   │   │   ├── companion/route.ts
│   │   │   └── notifications/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                      # shadcn/ui
│   │   ├── layout/                  # sidebar, topbar, shells
│   │   ├── forms/
│   │   ├── charts/
│   │   └── features/                # domain components
│   ├── lib/
│   │   ├── db.ts                    # Prisma client
│   │   ├── auth.ts                  # Auth.js config
│   │   ├── validations/             # Zod schemas
│   │   ├── utils.ts
│   │   └── constants.ts
│   ├── server/
│   │   ├── services/                # business logic
│   │   ├── ai/                      # adapter + services + prompts
│   │   ├── repositories/            # data access (optional)
│   │   └── guards/                  # auth/ownership helpers
│   ├── types/
│   └── config/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example
├── .gitignore
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── vitest.config.ts
├── playwright.config.ts
└── package.json
```

---

## 9. Development Phases (summary)

See `DEVELOPMENT_ROADMAP.md` for deliverables and acceptance criteria.

- Phase 1: Discovery, architecture, DB, AI, UI/UX, blueprint. (THIS PHASE — complete)
- Phase 2: Foundation, deps, folder structure, DB connection, UI shell.
- Phase 3: Auth, onboarding, profile.
- Phase 4: Career catalog, exploration, comparison, AI recommendations.
- Phase 5: Assessment engine, scoring, skill gap.
- Phase 6: AI provider, roadmap generation, tasks, milestones, adaptive.
- Phase 7: Project catalog, recommendations, tracking, evidence.
- Phase 8: Progress, analytics, achievements, notifications, next-best-action.
- Phase 9: Interview prep, mock interviews, AI feedback, companion.
- Phase 10: Testing, security audit, optimization, docs, demo.

Hackathon MVP priority: onboarding → career discovery → assessment → skill gap → roadmap → projects → progress → UI → demo. Do not build unfinished features.

---

## 10. Zero-Budget & Portability Strategy
- Local dev uses Docker Postgres (free) or a free hosted Postgres.
- AI uses free tiers (Groq, Gemini, OpenRouter) or local OpenAI-compatible gateway (Ollama). App must run with no AI configured (deterministic fallback). OmniRoute is not used.
- No paid hosting assumed; deploy to any Node-compatible host (Vercel free tier, Cloudflare Pages, self-host).
- PostgreSQL portable across providers; Prisma migrations.
- No vendor-specific DB features; use standard SQL.
- Secrets via env; `.env.example` documents required vars.

See `SECURITY.md` and `AI_ARCHITECTURE.md`.

---

## 11. Risks & Technical Decisions
| Risk | Mitigation |
|---|---|
| Node 24 too new for some deps | Recommend Node 20 LTS in docs; test in Phase 2. |
| No local Postgres | Use Docker; document setup. |
| No AI keys in env | Deterministic fallback data + clear "AI not configured" state. |
| AI output unreliable | Zod schema validation + retry + fallback; never trust raw output. |
| Scope creep for hackathon | Strict MVP priority list; mark advanced features as future. |
| Cross-user data leakage | Server-side ownership checks on every query; tests. |
| Token/cost overuse | Rate limiting, token caps, caching. |

Decisions requiring approval:
1. Use pnpm over npm for lockfile.
2. Use Auth.js credentials (email+password) for MVP; OAuth providers optional later.
3. Use Docker for local Postgres (user must start Docker Desktop).
4. AI default provider: OpenAI-compatible adapter with env `AI_BASE_URL`/`AI_API_KEY`/`AI_MODEL`; if unset, fallback mode.
5. Hackathon MVP scope (list above).

---

## 12. Documentation Created in Phase 1
- `PROJECT_BLUEPRINT.md` (this file)
- `REQUIREMENTS.md`
- `ARCHITECTURE.md`
- `DATABASE_DESIGN.md`
- `API_SPECIFICATION.md`
- `AI_ARCHITECTURE.md`
- `SECURITY.md`
- `UI_UX_SPECIFICATION.md`
- `DEVELOPMENT_ROADMAP.md`
- `.env.example`

No application code, packages, migrations, or deployments were created. No git commits.
