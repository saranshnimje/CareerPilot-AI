# CareerPilot AI — Database Design

PostgreSQL + Prisma ORM. Normalized. All student data scoped by `userId`.

## 1. Conventions
- PK: `id` UUID (default `gen_random_uuid()` / Prisma `@default(uuid())`).
- Timestamps: `createdAt`, `updatedAt` on all tables.
- Soft state via status enums, not soft-delete (preserve history).
- Money not involved.
- Enums defined in Prisma schema (portable).

## 2. Entity List
Identity: User, StudentProfile, UserSettings, Account, Session, VerificationToken (Auth.js).
Career: CareerCategory, Career, CareerSkill, SavedCareer, CareerComparison.
Skills: Skill, StudentSkill, SkillEvidence, SkillGap.
Assessments: Assessment, AssessmentQuestion, AssessmentOption, AssessmentAttempt, AssessmentAnswer.
Roadmap: Roadmap, RoadmapVersion, RoadmapPhase, RoadmapTask, TaskDependency, LearningResource, TaskResource.
Projects: Project, ProjectSkill, ProjectRecommendation, StudentProject, ProjectMilestone.
Progress: ProgressRecord, LearningActivity, Achievement, StudentAchievement.
Interview: InterviewQuestion, InterviewSession, InterviewAnswer, InterviewFeedback.
AI: AIInteraction, AIUsageRecord.
Notifications: Notification, NotificationPreference.

## 3. Prisma Schema (proposed)

```prisma
generator client { provider = "prisma-client-js" }
datasource db { provider = "postgresql"; url = env("DATABASE_URL") }

// ---------- Identity ----------
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  emailVerified DateTime?
  name          String?
  image         String?
  passwordHash  String?   // credentials only
  role          UserRole  @default(STUDENT)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  profile       StudentProfile?
  settings      UserSettings?
  accounts      Account[]
  sessions      Session[]

  savedCareers  SavedCareer[]
  comparisons   CareerComparison[]
  skills        StudentSkill[]
  evidences     SkillEvidence[]
  gaps          SkillGap[]
  attempts      AssessmentAttempt[]
  roadmaps      Roadmap[]
  projects      StudentProject[]
  activities    LearningActivity[]
  achievements  StudentAchievement[]
  interviewSessions InterviewSession[]
  aiInteractions AIInteraction[]
  notifications Notification[]

  @@index([email])
}

enum UserRole { STUDENT ADMIN }

model StudentProfile {
  id              String   @id @default(uuid())
  userId          String   @unique
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  // personal
  location        String?
  // education
  institution     String?
  degree          String?
  branch          String?
  academicYear    Int?
  semester        Int?
  graduationYear  Int?
  // technical
  programmingLanguages String[] @default([])
  frameworks      String[] @default([])
  databases       String[] @default([])
  tools           String[] @default([])
  subjects        String[] @default([])
  // interests & career prefs
  interests       String[] @default([])
  preferredCareer String?
  experienceLevel ExperienceLevel @default(BEGINNER)
  learningHoursPerWeek Int?     @default(10)
  targetTimelineWeeks Int?     @default(12)
  careerGoalText  String?
  // meta
  profileCompletion Int     @default(0)
  onboardingStep  Int      @default(0)
  onboardingCompleted Boolean @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([userId])
}

enum ExperienceLevel { BEGINNER INTERMEDIATE ADVANCED }

model UserSettings {
  id        String   @id @default(uuid())
  userId    String   @unique
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  theme     String   @default("system")
  emailNotifications Boolean @default(true)
  inAppNotifications Boolean @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// Auth.js required models
model Account {
  id                String  @id @default(uuid())
  userId            String
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  @@unique([provider, providerAccountId])
  @@index([userId])
}

model Session {
  id           String   @id @default(uuid())
  sessionToken String   @unique
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expires      DateTime
  @@index([userId])
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime
  @@unique([identifier, token])
}

// ---------- Career ----------
model CareerCategory {
  id          String   @id @default(uuid())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  order       Int      @default(0)
  careers     Career[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Career {
  id            String   @id @default(uuid())
  slug          String   @unique
  categoryId    String
  category      CareerCategory @relation(fields: [categoryId], references: [id])
  name          String
  description   String
  responsibilities String[]
  tools         String[]
  interviewTopics String[]
  stages        String[]   // career development stages
  prerequisitesBeginner String[]
  prerequisitesIntermediate String[]
  prerequisitesAdvanced String[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  skills        CareerSkill[]
  savedBy       SavedCareer[]
  comparisons   CareerComparison[]
  gaps          SkillGap[]
  roadmaps      Roadmap[]
  projects      Project[]       @relation("CareerProjects")
  interviewQuestions InterviewQuestion[]
  assessments   Assessment[]

  @@index([categoryId])
  @@index([slug])
}

model CareerSkill {
  id        String   @id @default(uuid())
  careerId  String
  career    Career   @relation(fields: [careerId], references: [id], onDelete: Cascade)
  skillId   String
  skill     Skill    @relation(fields: [skillId], references: [id], onDelete: Cascade)
  level     SkillLevel @default(INTERMEDIATE) // required level
  priority  Int      @default(0)
  createdAt DateTime @default(now())

  @@unique([careerId, skillId])
  @@index([careerId])
  @@index([skillId])
}

enum SkillLevel { BEGINNER INTERMEDIATE ADVANCED }

model SavedCareer {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  careerId  String
  career    Career   @relation(fields: [careerId], references: [id], onDelete: Cascade)
  notes     String?
  createdAt DateTime @default(now())
  @@unique([userId, careerId])
  @@index([userId])
}

model CareerComparison {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  careerIds String[]
  createdAt DateTime @default(now())
  @@index([userId])
}

// ---------- Skills ----------
model Skill {
  id          String   @id @default(uuid())
  slug        String   @unique
  name        String
  category    String?
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  careerSkills CareerSkill[]
  studentSkills StudentSkill[]
  evidences    SkillEvidence[]
  gaps         SkillGap[]
  questions    AssessmentQuestion[]
  resources    LearningResource[]
  projectSkills ProjectSkill[]
  tasks        RoadmapTask[] @relation("TaskSkills")

  @@index([slug])
}

model StudentSkill {
  id          String     @id @default(uuid())
  userId      String
  user        User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  skillId     String
  skill       Skill      @relation(fields: [skillId], references: [id], onDelete: Cascade)
  source      SkillSource @default(SELF_REPORTED)
  level       SkillLevel  @default(BEGINNER)
  confidence  Int?        // 0-100
  verified    Boolean     @default(false)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  @@unique([userId, skillId, source])
  @@index([userId])
  @@index([skillId])
}

enum SkillSource { SELF_REPORTED ASSESSED PROJECT_EVIDENCE CERTIFICATE }

model SkillEvidence {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  skillId     String
  skill       Skill    @relation(fields: [skillId], references: [id], onDelete: Cascade)
  type        EvidenceType
  referenceId String?  // assessmentAttemptId / studentProjectId / etc.
  note        String?
  createdAt   DateTime @default(now())
  @@index([userId])
  @@index([skillId])
}

enum EvidenceType { ASSESSMENT PROJECT CERTIFICATE EXERCISE REPOSITORY }

model SkillGap {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  careerId    String
  career      Career   @relation(fields: [careerId], references: [id], onDelete: Cascade)
  skillId     String
  skill       Skill    @relation(fields: [skillId], references: [id], onDelete: Cascade)
  currentLevel SkillLevel?
  requiredLevel SkillLevel
  status      GapStatus
  priority    Int      @default(0)
  explanation Json?    // structured explanation
  computedAt  DateTime @default(now())
  @@index([userId])
  @@index([careerId])
  @@unique([userId, careerId, skillId])
}

enum GapStatus { STRENGTH PARTIAL MISSING NEEDS_IMPROVEMENT }

// ---------- Assessments ----------
model Assessment {
  id          String   @id @default(uuid())
  careerId    String?
  career      Career?  @relation(fields: [careerId], references: [id])
  skillId     String?
  skill       Skill?   @relation(fields: [skillId], references: [id])
  title       String
  description String?
  difficulty  SkillLevel @default(BEGINNER)
  timeLimitSec Int?
  isPublished Boolean @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  questions   AssessmentQuestion[]
  attempts    AssessmentAttempt[]

  @@index([careerId])
  @@index([skillId])
}

model AssessmentQuestion {
  id            String   @id @default(uuid())
  assessmentId  String
  assessment    Assessment @relation(fields: [assessmentId], references: [id], onDelete: Cascade)
  skillId       String?
  skill         Skill?   @relation(fields: [skillId], references: [id])
  type          QuestionType @default(MCQ)
  prompt        String
  explanation   String?
  difficulty    SkillLevel @default(BEGINNER)
  points        Int      @default(1)
  order         Int      @default(0)
  createdAt     DateTime @default(now())

  options       AssessmentOption[]
  answers       AssessmentAnswer[]

  @@index([assessmentId])
}

enum QuestionType { MCQ TRUE_FALSE SCENARIO CONCEPTUAL }

model AssessmentOption {
  id         String   @id @default(uuid())
  questionId String
  question   AssessmentQuestion @relation(fields: [questionId], references: [id], onDelete: Cascade)
  text       String
  isCorrect  Boolean  @default(false)
  order      Int      @default(0)
  @@index([questionId])
}

model AssessmentAttempt {
  id           String   @id @default(uuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  assessmentId String
  assessment   Assessment @relation(fields: [assessmentId], references: [id], onDelete: Cascade)
  startedAt    DateTime @default(now())
  submittedAt  DateTime?
  score        Int?     // raw points
  maxScore     Int?
  percentage   Float?
  level        SkillLevel?
  status       AttemptStatus @default(IN_PROGRESS)
  createdAt    DateTime @default(now())

  answers      AssessmentAnswer[]

  @@index([userId])
  @@index([assessmentId])
}

enum AttemptStatus { IN_PROGRESS SUBMITTED TIMED_OUT }

model AssessmentAnswer {
  id         String   @id @default(uuid())
  attemptId  String
  attempt    AssessmentAttempt @relation(fields: [attemptId], references: [id], onDelete: Cascade)
  questionId String
  question   AssessmentQuestion @relation(fields: [questionId], references: [id], onDelete: Cascade)
  optionId   String?
  textAnswer String?
  isCorrect  Boolean?
  pointsEarned Int     @default(0)
  createdAt  DateTime @default(now())
  @@unique([attemptId, questionId])
  @@index([attemptId])
}

// ---------- Roadmap ----------
model Roadmap {
  id           String   @id @default(uuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  careerId     String?
  career       Career?  @relation(fields: [careerId], references: [id])
  title        String
  description  String?
  durationWeeks Int
  weeklyHours  Int
  status       RoadmapStatus @default(ACTIVE)
  currentVersion Int      @default(1)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  versions     RoadmapVersion[]
  phases       RoadmapPhase[]

  @@index([userId])
  @@index([careerId])
}

enum RoadmapStatus { ACTIVE COMPLETED ARCHIVED }

model RoadmapVersion {
  id        String   @id @default(uuid())
  roadmapId String
  roadmap   Roadmap  @relation(fields: [roadmapId], references: [id], onDelete: Cascade)
  version   Int
  snapshot  Json     // full roadmap snapshot for history
  reason    String?
  createdAt DateTime @default(now())
  @@unique([roadmapId, version])
  @@index([roadmapId])
}

model RoadmapPhase {
  id          String   @id @default(uuid())
  roadmapId   String
  roadmap     Roadmap  @relation(fields: [roadmapId], references: [id], onDelete: Cascade)
  title       String
  description String?
  order       Int      @default(0)
  startWeek   Int?
  endWeek     Int?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  tasks       RoadmapTask[]

  @@index([roadmapId])
}

model RoadmapTask {
  id           String   @id @default(uuid())
  phaseId      String
  phase        RoadmapPhase @relation(fields: [phaseId], references: [id], onDelete: Cascade)
  title        String
  description  String?
  objectives   String[]
  priority     TaskPriority @default(MEDIUM)
  estimatedHours Float      @default(1)
  status       TaskStatus  @default(NOT_STARTED)
  startWeek    Int?
  dueWeek      Int?
  completedAt  DateTime?
  blockedReason String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  skills       Skill[]   @relation("TaskSkills")
  dependencies TaskDependency[] @relation("TaskDeps")
  dependents   TaskDependency[] @relation("TaskDependents")
  resources    TaskResource[]

  @@index([phaseId])
  @@index([status])
}

enum TaskPriority { LOW MEDIUM HIGH CRITICAL }
enum TaskStatus { NOT_STARTED IN_PROGRESS COMPLETED BLOCKED }

model TaskDependency {
  id             String   @id @default(uuid())
  taskId         String
  task           RoadmapTask @relation("TaskDeps", fields: [taskId], references: [id], onDelete: Cascade)
  prerequisiteId String
  prerequisite   RoadmapTask @relation("TaskDependents", fields: [prerequisiteId], references: [id], onDelete: Cascade)
  @@unique([taskId, prerequisiteId])
  @@index([taskId])
  @@index([prerequisiteId])
}

model LearningResource {
  id          String   @id @default(uuid())
  title       String
  description String?
  provider    String?
  url         String
  topic       String?
  difficulty  SkillLevel?
  durationMin Int?
  type        ResourceType
  skillId     String?
  skill       Skill?   @relation(fields: [skillId], references: [id])
  isPublished Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  taskResources TaskResource[]

  @@index([skillId])
  @@index([type])
}

enum ResourceType { DOCUMENTATION VIDEO COURSE TUTORIAL PRACTICE ARTICLE OFFICIAL PROJECT_TUTORIAL }

model TaskResource {
  id         String   @id @default(uuid())
  taskId     String
  task       RoadmapTask @relation(fields: [taskId], references: [id], onDelete: Cascade)
  resourceId String
  resource   LearningResource @relation(fields: [resourceId], references: [id], onDelete: Cascade)
  @@unique([taskId, resourceId])
  @@index([taskId])
}

// ---------- Projects ----------
model Project {
  id          String   @id @default(uuid())
  careerId    String?
  career      Career?  @relation("CareerProjects", fields: [careerId], references: [id])
  title       String
  description String
  problem     String?
  difficulty  SkillLevel @default(BEGINNER)
  stack       String[]
  objectives  String[]
  steps       String[]
  milestones  String[]
  expectedOutput String?
  portfolioGuidance String?
  isPublished Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  skills      ProjectSkill[]
  students    StudentProject[]
  recommendations ProjectRecommendation[]

  @@index([careerId])
  @@index([difficulty])
}

model ProjectSkill {
  id        String   @id @default(uuid())
  projectId String
  project   Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  skillId   String
  skill     Skill    @relation(fields: [skillId], references: [id], onDelete: Cascade)
  @@unique([projectId, skillId])
  @@index([projectId])
}

model ProjectRecommendation {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  reason      String?
  createdAt   DateTime @default(now())
  @@index([userId])
}

model StudentProject {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  projectId   String?
  project     Project? @relation(fields: [projectId], references: [id])
  title       String
  description String?
  githubUrl   String?
  status      ProjectStatus @default(PLANNED)
  startedAt   DateTime?
  completedAt DateTime?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  milestones  ProjectMilestone[]
  skills      StudentProjectSkill[]

  @@index([userId])
}

enum ProjectStatus { PLANNED IN_PROGRESS COMPLETED ON_HOLD }

model ProjectMilestone {
  id              String   @id @default(uuid())
  studentProjectId String
  studentProject  StudentProject @relation(fields: [studentProjectId], references: [id], onDelete: Cascade)
  title           String
  status          MilestoneStatus @default(PENDING)
  completedAt     DateTime?
  createdAt       DateTime @default(now())
  @@index([studentProjectId])
}

enum MilestoneStatus { PENDING DONE }

model StudentProjectSkill {
  id              String   @id @default(uuid())
  studentProjectId String
  studentProject  StudentProject @relation(fields: [studentProjectId], references: [id], onDelete: Cascade)
  skillId         String
  skill           Skill    @relation(fields: [skillId], references: [id], onDelete: Cascade)
  @@unique([studentProjectId, skillId])
}

// ---------- Progress ----------
model LearningActivity {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  type      ActivityType
  refId     String?  // taskId, attemptId, projectId
  metadata  Json?
  hours     Float    @default(0)
  createdAt DateTime @default(now())
  @@index([userId])
  @@index([createdAt])
}

enum ActivityType { TASK_COMPLETED ASSESSMENT_COMPLETED PROJECT_MILESTONE ROADMAP_GENERATED RESOURCE_COMPLETED OTHER }

model ProgressRecord {
  id           String   @id @default(uuid())
  userId       String
  roadmapId    String?
  overallPercent Float   @default(0)
  tasksCompleted Int     @default(0)
  tasksTotal    Int     @default(0)
  milestonesCompleted Int @default(0)
  hoursSpent    Float   @default(0)
  computedAt   DateTime @default(now())
  @@index([userId])
}

model Achievement {
  id          String   @id @default(uuid())
  slug        String   @unique
  title       String
  description String?
  icon        String?
  createdAt   DateTime @default(now())
}

model StudentAchievement {
  id            String   @id @default(uuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  achievementId String
  achievement   Achievement @relation(fields: [achievementId], references: [id], onDelete: Cascade)
  earnedAt      DateTime @default(now())
  @@unique([userId, achievementId])
  @@index([userId])
}

// ---------- Interview ----------
model InterviewQuestion {
  id        String   @id @default(uuid())
  careerId  String?
  career    Career?  @relation(fields: [careerId], references: [id])
  skillId   String?
  skill     Skill?   @relation(fields: [skillId], references: [id])
  type      InterviewQuestionType @default(TECHNICAL)
  difficulty SkillLevel @default(BEGINNER)
  question  String
  answer    String?
  hints     String[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@index([careerId])
  @@index([type])
}

enum InterviewQuestionType { TECHNICAL HR BEHAVIORAL SYSTEM_DESIGN }

model InterviewSession {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  careerId  String?
  mode      InterviewMode @default(TEXT)
  startedAt DateTime @default(now())
  endedAt   DateTime?
  score     Float?
  feedback  String?
  createdAt DateTime @default(now())

  answers   InterviewAnswer[]

  @@index([userId])
}

enum InterviewMode { TEXT }

model InterviewAnswer {
  id         String   @id @default(uuid())
  sessionId  String
  session    InterviewSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  questionId String?
  question   InterviewQuestion? @relation(fields: [questionId], references: [id])
  questionText String?
  answerText String
  aiFeedback String?
  score      Float?
  createdAt  DateTime @default(now())
  @@index([sessionId])
}

// ---------- AI ----------
model AIInteraction {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  feature   AIFeature
  prompt    String   // may be truncated/redacted
  response  String?  // may be truncated
  model     String?
  provider  String?
  tokensIn  Int?
  tokensOut Int?
  latencyMs Int?
  status    AIStatus @default(SUCCESS)
  error     String?
  createdAt DateTime @default(now())
  @@index([userId])
  @@index([feature])
  @@index([createdAt])
}

enum AIFeature { CAREER_RECOMMENDATION SKILL_ANALYSIS ROADMAP_GENERATION PROJECT_RECOMMENDATION INTERVIEW_FEEDBACK COMPANION }
enum AIStatus { SUCCESS FAILED TIMEOUT INVALID_OUTPUT }

model AIUsageRecord {
  id        String   @id @default(uuid())
  userId    String?
  feature   AIFeature
  provider  String
  model     String
  tokensIn  Int      @default(0)
  tokensOut Int      @default(0)
  costUsd   Float    @default(0)
  createdAt DateTime @default(now())
  @@index([createdAt])
}

// ---------- Notifications ----------
model Notification {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  type      NotificationType
  title     String
  body      String?
  link      String?
  read      Boolean  @default(false)
  createdAt DateTime @default(now())
  @@index([userId])
  @@index([read])
}

enum NotificationType { ROADMAP_GENERATED MILESTONE_COMPLETED ASSESSMENT_RESULT NEXT_TASK PROJECT_REMINDER ROADMAP_ADJUSTMENT LEARNING_REMINDER SYSTEM }

model NotificationPreference {
  id        String   @id @default(uuid())
  userId    String   @unique
  inApp     Boolean  @default(true)
  email     Boolean  @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## 4. Indexing Strategy
- All FKs indexed.
- Unique constraints on natural keys (email, slugs, provider accounts).
- Composite uniques for join uniqueness.
- Time-based indexes on activity/ai/notifications for dashboards.

## 5. Migration Strategy
- Prisma Migrate for dev (`migrate dev`) and deploy (`migrate deploy`).
- Seed script (`prisma/seed`) idempotent (upsert by slug).
- Never edit applied migrations; create new ones.

## 6. Data Portability
- Standard PostgreSQL types only.
- No vendor-specific extensions required (uuid via pgcrypto or Prisma client).
- Backups via `pg_dump`.

## 7. Open Questions
- Whether to store full AI prompts (privacy). Decision: store truncated/redacted; configurable.
- Soft delete for accounts? MVP: hard delete cascades. Revisit if audit needed.