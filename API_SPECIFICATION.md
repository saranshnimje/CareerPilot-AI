# CareerPilot AI — API Specification

Base: `/api`. All endpoints require authenticated session unless marked Public. Responses are JSON. Errors: `{ error: { code, message } }` with appropriate HTTP status.

## 1. Auth
Auth.js handles `/api/auth/*` (signin, signout, session, csrf). Custom:
- `POST /api/auth/register` — { email, password, name? } → { user }
- `POST /api/auth/forgot-password` — { email } → 204
- `POST /api/auth/reset-password` — { token, password } → 204
- `POST /api/auth/verify-email` — { token } → 204

## 2. Profile
- `GET /api/profile` → StudentProfile + completion
- `PUT /api/profile` — partial profile update → StudentProfile
- `GET /api/profile/completion` → { percent, missing[] }

## 3. Careers
- `GET /api/careers` — query: q, category, page, limit → { items, total }
- `GET /api/careers/:slug` → CareerDetail
- `GET /api/careers/categories` → CareerCategory[]
- `POST /api/careers/save` — { careerId } → SavedCareer
- `DELETE /api/careers/save/:careerId` → 204
- `GET /api/careers/saved` → SavedCareer[]
- `POST /api/careers/compare` — { careerIds[] } → ComparisonResult
- `POST /api/careers/select-target` — { careerId } → { ok }
- `POST /api/careers/recommend` → { recommendations: CareerRecommendation[] } (AI; fallback deterministic)

## 4. Skills
- `GET /api/skills` → Skill[]
- `GET /api/skills/mine` → StudentSkill[]
- `POST /api/skills/self-report` — { skillId, level } → StudentSkill
- `DELETE /api/skills/self-report/:skillId` → 204

## 5. Assessments
- `GET /api/assessments` — query: careerId, skillId, difficulty → Assessment[]
- `GET /api/assessments/:id` → Assessment with questions (answers hidden)
- `POST /api/assessments/:id/attempts` → { attemptId }
- `GET /api/attempts/:id` → Attempt + questions
- `POST /api/attempts/:id/answers` — { questionId, optionId?, textAnswer? } → { ok }
- `POST /api/attempts/:id/submit` → AssessmentResult
- `GET /api/attempts` — history → Attempt[]
- `GET /api/attempts/:id/result` → AssessmentResult with explanations

## 6. Skill Gap
- `POST /api/skill-gap/compute` — { careerId } → SkillGap[] (recomputes)
- `GET /api/skill-gap` — query: careerId → SkillGap[]
- `GET /api/skill-gap/:careerId/explain/:skillId` → Explanation

## 7. Roadmap
- `POST /api/roadmap/generate` — { careerId, durationWeeks, weeklyHours } → Roadmap
- `GET /api/roadmap` → active Roadmap with phases/tasks
- `GET /api/roadmap/:id` → Roadmap
- `GET /api/roadmap/:id/versions` → RoadmapVersion[]
- `PATCH /api/roadmap/tasks/:taskId` — { status, blockedReason? } → RoadmapTask
- `POST /api/roadmap/adapt` — { reason? } → { adjusted: bool, version? }
- `GET /api/roadmap/next-task` → RoadmapTask | null

## 8. Resources
- `GET /api/resources` — query: skillId, type, difficulty, q → LearningResource[]
- `GET /api/resources/:id` → LearningResource
- `POST /api/resources/save` — { resourceId } → 204
- `POST /api/resources/complete` — { resourceId } → 204

## 9. Projects
- `GET /api/projects` — query: careerId, difficulty, q → Project[]
- `GET /api/projects/:id` → ProjectDetail
- `POST /api/projects/recommend` — { careerId? } → ProjectRecommendation[]
- `POST /api/projects/start` — { projectId, title? } → StudentProject
- `GET /api/projects/mine` → StudentProject[]
- `PATCH /api/projects/mine/:id` — { status, githubUrl, description } → StudentProject
- `POST /api/projects/mine/:id/milestones/:milestoneId/complete` → 204

## 10. Progress & Analytics
- `GET /api/analytics/overview` → Overview (progress, stage, next action, charts data)
- `GET /api/analytics/skills` → skill progress
- `GET /api/analytics/activity` — query: range → activity series
- `GET /api/analytics/readiness` → CareerReadiness { score?, strengths[], weaknesses[], explanation } (explainable)
- `GET /api/achievements` → StudentAchievement[]

## 11. Interview
- `GET /api/interview/questions` — query: careerId, type, difficulty → InterviewQuestion[]
- `POST /api/interview/sessions` — { careerId?, mode } → InterviewSession
- `POST /api/interview/sessions/:id/answers` — { questionId?, questionText?, answerText } → InterviewAnswer (with AI feedback)
- `POST /api/interview/sessions/:id/end` → InterviewSession with summary
- `GET /api/interview/sessions/:id` → session + answers
- `GET /api/interview/history` → InterviewSession[]

## 12. AI Companion
- `POST /api/companion/chat` — { message, conversationId? } → { reply, conversationId }
- Rate limited per user.

## 13. Notifications
- `GET /api/notifications` → Notification[]
- `PATCH /api/notifications/:id/read` → 204
- `POST /api/notifications/read-all` → 204
- `GET /api/notifications/preferences` → NotificationPreference
- `PUT /api/notifications/preferences` → NotificationPreference

## 14. Settings
- `GET /api/settings` → UserSettings
- `PUT /api/settings` → UserSettings

## 15. System
- `GET /api/health` → { status, db, aiConfigured }

## 16. Conventions
- Pagination: `?page=1&limit=20` → `{ items, total, page, pageSize }`.
- Sorting: `?sort=field&order=asc|desc`.
- All timestamps ISO 8601 UTC.
- Idempotent writes where sensible (upsert by natural key).
- AI endpoints return `{ aiConfigured: boolean }` flag and `fallback: boolean` when deterministic data used.