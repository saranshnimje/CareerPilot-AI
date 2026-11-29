# CareerPilot AI — System Architecture

## 1. Architecture Style
Modular monolith: single Next.js application with clear server-side module boundaries (services, repositories, AI adapter). Chosen for hackathon speed while preserving clean seams for later extraction.

## 2. High-Level Diagram

```
┌──────────────────────────────────────────────────────┐
│                  Browser (Client)                    │
│  React components, forms, charts, theme              │
└──────────────────────┬───────────────────────────────┘
                       │ HTTPS
┌──────────────────────▼───────────────────────────────┐
│            Next.js App Router (Server)              │
│  ┌──────────────────────────────────────────────┐   │
│  │ Route Handlers / Server Actions / SC          │   │
│  │  - auth guards (Auth.js session)             │   │
│  │  - Zod validation                            │   │
│  └──────────────┬───────────────────────────────┘   │
│  ┌──────────────▼───────────────────────────────┐   │
│  │ Service Layer (business logic, ownership)     │   │
│  │  CareerService, AssessmentService,            │   │
│  │  SkillGapService, RoadmapService,             │   │
│  │  ProjectService, ProgressService,             │   │
│  │  InterviewService, CompanionService,          │   │
│  │  NextBestActionService, NotificationService   │   │
│  └──────────────┬───────────────────────────────┘   │
│  ┌──────────────▼───────────────────────────────┐   │
│  │ AI Adapter Layer (provider-independent)       │   │
│  │  CareerRecommendationService                 │   │
│  │  SkillAnalysisService                        │   │
│  │  RoadmapGenerationService                    │   │
│  │  ProjectRecommendationService                 │   │
│  │  InterviewFeedbackService                    │   │
│  │  CareerCompanionService                      │   │
│  └──────────────┬───────────────────────────────┘   │
│  ┌──────────────▼───────────────────────────────┐   │
│  │ Prisma ORM (typed data access)               │   │
│  └──────────────┬───────────────────────────────┘   │
└──────────────────┼───────────────────────────────────┘
                   │
┌──────────────────▼───────────────────────────────────┐
│                PostgreSQL                            │
└──────────────────────────────────────────────────────┘
```

## 3. Module Boundaries
Each service:
- Accepts validated DTOs (Zod).
- Verifies authentication + ownership internally (defense in depth).
- Returns typed results; maps DB errors to safe domain errors.
- Is the only place that mutates domain data.

Repositories (optional thin layer) wrap Prisma calls for testability; services may call Prisma directly in MVP to reduce boilerplate, but all queries must be scoped by `userId`.

## 4. Request Flow (standard)
1. Client calls Route Handler / Server Action.
2. Server verifies session (Auth.js); reject 401 if invalid.
3. Parse + validate input with Zod; reject 400 on failure.
4. Service checks ownership (userId from session, never from body).
5. Service performs DB transaction where multi-step.
6. Service returns safe DTO.
7. Route handler serializes; client updates UI.

## 5. AI Request Flow
See `AI_ARCHITECTURE.md`:
Student request → auth → load authorized context → validate → build prompt → call provider → parse structured output → validate (Zod) → apply business rules → persist → return safe response. Fallback to deterministic data if AI unavailable/invalid.

## 6. Data Ownership Model
- Every student-owned row has `userId` FK to `User`.
- All reads/writes filter by authenticated `userId`.
- Admin-only operations (none in MVP beyond seed) are separate.
- Shared catalogs (Career, Skill, Question, Resource, Project) are read-only to students.

## 7. Caching Strategy (MVP)
- Catalog data (careers, skills) cached in-memory per request via React cache / unstable_cache with short TTL.
- AI responses not cached by default except deterministic fallbacks; consider caching career recommendations per profile hash later.
- No Redis required for MVP.

## 8. Error Handling
- Domain errors: `NotFoundError`, `ForbiddenError`, `ValidationError`, `ConflictError`, `AIUnavailableError`.
- Route handlers map to HTTP status + safe message.
- Never leak stack traces or DB errors to client.
- Log server-side with request id; redact secrets/PII.

## 9. Concurrency & Transactions
- Roadmap generation + task creation in a single transaction.
- Assessment submission + score update + skill evidence in a transaction.
- Use Prisma `$transaction`.

## 10. Deployment
- Any Node-compatible host (Vercel, Cloudflare Pages via adapter, self-host, Docker).
- Env vars configure DB + AI + auth.
- Migrations run at deploy via `prisma migrate deploy`.
- Health check endpoint `/api/health`.

## 11. Observability
- Structured JSON logs (pino optional) with request id.
- AI usage records (tokens, latency, provider, success/fail).
- No secrets/PII in logs.

## 12. Scalability Notes
- Stateless app servers; DB is the bottleneck.
- Add read replicas / caching only if needed.
- Background jobs (notifications, roadmap adaptation) can run via cron/queue later; MVP synchronous.