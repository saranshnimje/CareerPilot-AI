# CareerPilot AI — Requirements Specification

## 1. Product Summary
AI-powered career development companion for students. Turns a student profile into a structured, adaptive career journey with explainable recommendations.

## 2. Functional Requirements

### FR-A Authentication & User Management
- FR-A1 Register with email + password (min policy: 8 chars, mixed case + number).
- FR-A2 Login/logout; secure session.
- FR-A3 Password reset (email if mailer configured; else dev-mode token link).
- FR-A4 Email verification (optional; configurable).
- FR-A5 Protected routes; server-side session verification.
- FR-A6 Profile management; account settings.
- FR-A7 User data isolation (no cross-user access).

### FR-B Onboarding & Profile
- FR-B1 Multi-step onboarding with progress save.
- FR-B2 Collect personal, education, technical, interests, career prefs.
- FR-B3 Allow incomplete profiles; show completion %.
- FR-B4 Edit profile anytime; re-trigger dependent recommendations.
- FR-B5 No forced unnecessary fields.

### FR-C Career Discovery
- FR-C1 Searchable catalog of 14+ careers.
- FR-C2 Filter by domain; view details; save favorites; compare; select target.
- FR-C3 Each career: description, responsibilities, skills (foundational/intermediate/advanced), tools, prerequisites, projects, resources, interview topics, stages.
- FR-C4 AI career recommendations from profile with explanation (existing skills, skills to develop, advantages, challenges, first action).
- FR-C5 No employment guarantees in wording.

### FR-D Skill Assessment
- FR-D1 Select domain/skill/difficulty; timed optional.
- FR-D2 MCQ + conceptual + scenario questions.
- FR-D3 Navigation, submit, auto-score, explanation.
- FR-D4 History, retake, recommendations.
- FR-D5 Skill levels: Not Assessed / Beginner / Intermediate / Advanced.
- FR-D6 Self-reported skills stored separately from assessed skills.

### FR-E Skill Gap Analysis
- FR-E1 Compare student skills vs target career requirements.
- FR-E2 Output: strengths, missing, partial, needs-improvement, learning order, priority, dependencies.
- FR-E3 Per missing skill: why it matters, professional use, prerequisites, difficulty for this student, next step.
- FR-E4 Visual dashboard.
- FR-E5 No arbitrary percentages without defined methodology.

### FR-F Learning Roadmap
- FR-F1 Generate personalized roadmap from career, skills, assessments, hours, level, timeline, progress.
- FR-F2 Structure: phases, weekly goals, tasks (title, description, objectives, priority, hours, skills, prereqs, resources, activities, milestones, status).
- FR-F3 Task statuses: Not Started / In Progress / Completed / Blocked.
- FR-F4 Adaptive: re-evaluate on task completion, score changes, new skills, goal/hours changes, missed milestones.
- FR-F5 Preserve history; versioning; never silently delete completed work.

### FR-G Learning Resources
- FR-G1 Catalog of resources (docs, videos, courses, tutorials, practice, articles, official, project tutorials).
- FR-G2 Fields: title, description, provider, URL, topic, difficulty, duration, skill, type.
- FR-G3 No fabricated URLs; only seeded/verified links.
- FR-G4 Save resources; mark completed.

### FR-H Projects
- FR-H1 Recommend projects by career, skills, level, gaps, completed tasks.
- FR-H2 Fields: title, description, problem, difficulty, skills, stack, objectives, steps, milestones, output, portfolio guidance.
- FR-H3 Save/start/track/milestone complete; GitHub link; description; skills demonstrated.
- FR-H4 Explain missing prerequisites for advanced projects.

### FR-I Progress & Analytics
- FR-I1 Track roadmap completion, task/milestone completion, skills, assessment history, projects, weekly activity, hours, career prep.
- FR-I2 Dashboard: overall progress, current goal, stage, next action, completed/pending tasks, skill charts, weekly activity, project progress, recent achievements.
- FR-I3 All analytics from stored data (no hardcoded numbers).

### FR-J Interview & Career Prep
- FR-J1 Role-specific question banks (technical/HR/behavioral).
- FR-J2 AI-generated questions, answer submission, AI feedback, correct answer explanation, improvement suggestions, history.
- FR-J3 Resume/portfolio/GitHub guidance, internship/placement prep, professional communication.

### FR-K AI Career Companion
- FR-K1 Chat with context (profile, goals, skills, assessments, roadmap, completed tasks, projects).
- FR-K2 Personalized actionable responses.
- FR-K3 No cross-user data; no override of security via chat.

### FR-L Notifications
- FR-L1 In-app notifications: roadmap generated, milestone completed, assessment result, next task, project reminder, roadmap adjustment, learning reminders.
- FR-L2 Avoid excessive notifications; prefs.

### Innovative (FR-IN)
- FR-IN1 Career Readiness Indicator (explainable; strengths/weaknesses; no employment guarantee).
- FR-IN2 Adaptive Learning Intelligence (extra practice, prerequisite lesson, revision, advanced challenge, schedule revision).
- FR-IN3 Skill Evidence Portfolio (assessments, projects, certs, exercises, repos).
- FR-IN4 Career Comparison (skills, compatibility, effort, prereqs, projects, roadmap).
- FR-IN5 Next Best Action engine.

## 3. Non-Functional Requirements
- NFR-1 Security: auth, authz, ownership, validation, rate limiting, secrets, CSRF, secure errors, prompt-injection defense.
- NFR-2 Performance: dashboard loads < 2s on local; AI requests < 30s with timeout + fallback.
- NFR-3 Accessibility: keyboard nav, ARIA, contrast, responsive.
- NFR-4 Portability: standard SQL, provider-agnostic AI, deployable to multiple hosts.
- NFR-5 Zero-budget: no mandatory paid services; local dev works without paid APIs.
- NFR-6 Observability: structured logs without secrets; AI usage records.
- NFR-7 Reliability: graceful degradation when AI unavailable.
- NFR-8 Data privacy: student data scoped to user; no cross-user leakage.

## 4. User Stories (selected)
- As a student, I can register and complete onboarding so the platform knows my background.
- As a student, I can explore and compare careers to choose a target.
- As a student, I can take an assessment to verify my skills.
- As a student, I can see my skill gaps against my target career.
- As a student, I can generate a personalized roadmap and track tasks.
- As a student, I can get project recommendations and track them.
- As a student, I can see my progress analytics and readiness.
- As a student, I can prepare for interviews and chat with the AI companion.

## 5. Acceptance Criteria (product-level)
- A student can complete the full happy path (register → onboarding → career → assessment → skill gap → roadmap → task complete → project → progress → companion) without errors.
- All dashboard numbers derive from stored data.
- AI features work when configured and degrade gracefully when not.
- No cross-user data access.
- Responsive on mobile/tablet/desktop.
- Light and dark themes.

## 6. Out of Scope for MVP (Phase 10+ / future)
- Voice interviews.
- Email/push notifications (in-app only for MVP).
- OAuth providers (credentials first).
- Native mobile app.
- Multi-language.
- Monetization/billing.
