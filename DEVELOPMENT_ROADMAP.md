# CareerPilot AI — Development Roadmap

## Phase 1 — Discovery, Architecture, Blueprint (COMPLETE)
Deliverables: repo audit, requirements, architecture, DB design, API spec, AI architecture, security, UI/UX spec, roadmap, planning docs.
Acceptance: All planning docs present; no app code; user approval to proceed.

## Phase 2 — Foundation
Deliverables:
- Next.js 15 + TS strict + Tailwind + shadcn/ui scaffold.
- Folder structure per blueprint.
- Prisma + DB connection + first migration.
- Auth.js base config.
- Reusable UI shell (sidebar/topbar/theme).
- ESLint/Prettier/Vitest/Playwright config.
- .env.example.
Acceptance: `pnpm dev` runs; `/` and `/dashboard` (protected) render; DB connects; lint/typecheck pass.

## Phase 3 — Auth, Onboarding, Profile
Deliverables: register/login/logout, password reset, protected routes, multi-step onboarding, profile edit, completion %.
Acceptance: register → onboarding → dashboard; profile persists; protected route redirects unauth; cross-user access blocked.

## Phase 4 — Career Catalog, Exploration, Comparison, AI Recs
Deliverables: seed 14 careers; search/filter/details; save/compare/select target; AI recommendation with fallback.
Acceptance: browse/search careers; compare; select target; recommendations show with explanations or fallback badge.

## Phase 5 — Assessment Engine, Scoring, Skill Gap
Deliverables: seed questions; assessment flow; scoring; history; skill gap compute + dashboard.
Acceptance: take assessment → score + explanations; skill levels updated; skill gap shows strengths/missing/partial with explanations.

## Phase 6 — AI Provider, Roadmap, Tasks, Milestones, Adaptive
Deliverables: provider adapter + env config; roadmap generation; task status; versioning; adaptation trigger.
Acceptance: generate roadmap; tasks render; mark complete; roadmap adapts on changes; fallback template works without AI.

## Phase 7 — Project Catalog, Recommendations, Tracking, Evidence
Deliverables: seed projects; recommendations; start/track/milestones; evidence linking.
Acceptance: recommended projects; start project; complete milestone; skills evidenced.

## Phase 8 — Progress, Analytics, Achievements, Notifications, Next-Best-Action
Deliverables: analytics dashboard; charts; achievements; in-app notifications; NBA engine.
Acceptance: all numbers from stored data; charts render; NBA shows actionable next step.

## Phase 9 — Interview Prep, Mock Interviews, AI Feedback, Companion
Deliverables: question banks; mock interview flow; AI feedback; companion chat with context.
Acceptance: mock interview end-to-end; companion answers using student context; rate limits work.

## Phase 10 — Testing, Security Audit, Optimization, Docs, Demo
Deliverables: unit/integration/E2E tests; security tests; perf pass; docs; demo recording.
Acceptance: critical E2E happy path passes; security tests pass; demo recorded.

## Hackathon MVP Priority
1. Onboarding
2. Career discovery
3. Assessment
4. Skill gap
5. Roadmap (AI + fallback)
6. Projects
7. Progress
8. UI polish
9. Demo

Avoid unfinished features; mark future work clearly.