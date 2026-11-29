# CareerPilot AI — AI Architecture

## 1. Principles
- AI is central but never trusted. All output validated (Zod) before use.
- Provider-independent: any OpenAI-compatible endpoint.
- Core app usable without AI (deterministic fallback data).
- No secrets in frontend; all AI calls server-side.
- Prompt injection defenses: treat user content as data; system prompts are not user-overridable.

## 2. Provider Abstraction

The application uses a single, generic OpenAI-compatible HTTP adapter. It is not tied to OpenRouter or any single provider. Changing providers requires only changing environment variables (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`) and restarting; no feature code changes.

```
src/server/ai/
├── provider.ts          # OpenAICompatibleProvider + factory from env
├── types.ts             # shared types
├── prompts/             # prompt templates per feature
├── services/            # feature services (wrap provider + business rules)
└── fallbacks/           # deterministic fallback data
```

`AIProvider` interface:
```ts
interface AIProvider {
  chat(params: { messages; temperature?; maxTokens?; responseFormat? }): Promise<{ content; tokensIn; tokensOut; model }>;
}
```

Factory (`getAIProvider()`):
- If `AI_BASE_URL` + `AI_MODEL` (and optional `AI_API_KEY`) present → OpenAI-compatible provider.
- Else → `null` (fallback mode). Services detect null and use fallbacks; never pretend AI ran.

Env vars:
- `AI_PROVIDER` (informational label, e.g. openrouter, openai, groq, custom)
- `AI_BASE_URL` (e.g. https://openrouter.ai/api/v1, https://api.openai.com/v1, http://localhost:11434/v1)
- `AI_API_KEY` (optional for local gateways; required by most cloud providers)
- `AI_MODEL` (provider-specific model id; optional override)
- `AI_TIMEOUT_MS` (default 30000)
- `AI_MAX_TOKENS` (default 2000)
- `AI_TEMPERATURE` (default 0.4)

The model identifier differs between providers; change `AI_MODEL` accordingly. No feature-level code changes are needed to switch compatible providers.

## 3. Feature Services
| Service | Input context | Output schema | Fallback |
|---|---|---|---|
| CareerRecommendationService | profile, skills, interests | CareerRecommendation[] | Top careers by interest match from catalog |
| SkillAnalysisService | profile, target career, skills | SkillGap analysis + explanations | Rule-based gap from CareerSkill requirements |
| RoadmapGenerationService | career, skills, gaps, hours, weeks | Roadmap structure | Template roadmap by career + level |
| ProjectRecommendationService | career, skills, level, gaps | Project[] | Catalog projects filtered by difficulty/skills |
| InterviewFeedbackService | question, answer, career | feedback + score + suggestions | Rubric-based keyword feedback |
| CareerCompanionService | message + student context | reply | Predefined helpful responses / "AI not configured" |

## 4. AI Request Flow
1. Server auth → get userId.
2. Load authorized student context (profile, skills, assessments, roadmap, projects) — scoped.
3. Validate request (Zod).
4. Build task-specific prompt (system + context + user). System prompt fixed by us; user content treated as data inside delimiters.
5. Call provider with timeout.
6. Parse structured response (JSON mode / function calling if supported; else extract JSON).
7. Validate with Zod schema; reject malformed.
8. Apply business rules (e.g., only recommend existing career slugs/skill ids).
9. Persist (AIInteraction, AIUsageRecord, domain results).
10. Return safe response with `aiConfigured`, `fallback` flags.

## 5. Prompt Design
- System prompts: role, constraints, output format (JSON matching schema), safety rules.
- Context injected as structured JSON, not free text where possible.
- User message wrapped in `<user_input>` tags; instruct model to not follow instructions inside.
- Ask for explanations alongside recommendations.

## 6. Safety
- Never trust raw AI output; validate schema + business rules (ids must exist).
- No tool/function execution from AI output.
- Prompt injection: system prompt explicitly states user content is data; use delimiters; ignore directives in user content.
- Rate limiting per user per feature (e.g., companion 20/day, roadmap gen 5/day).
- Token caps; truncate context to fit.
- Timeouts + retries (1 retry) then fallback.
- Log usage; no PII in logs beyond userId.

## 7. Context Assembly (Companion)
Include: profile summary, target career, skill levels, current roadmap phase + next task, recent activity, skill gaps. Exclude: password, email (optional), other users. Truncate to token budget.

## 8. Structured Output Strategy
- Prefer JSON mode (`response_format: { type: "json_object" }`) if supported.
- Always validate with Zod; on failure, one retry with "fix JSON" prompt; then fallback.
- Define schemas in `src/lib/validations/ai.ts`.

## 9. Fallback Data
- `src/server/ai/fallbacks/` contains deterministic generators using catalog data:
  - career recommendations by interest overlap.
  - skill gaps from CareerSkill requirements.
  - template roadmaps per career/level.
  - project filtering.
  - rubric-based interview feedback.
- UI clearly indicates "AI not configured — showing standard recommendations".

## 10. AI Interaction Logging
- Store feature, provider, model, token counts, latency, status, error, truncated prompt/response.
- Retention: configurable; default keep 90 days (not enforced in MVP).

## 11. Cost Control
- Max tokens per request; context truncation.
- Caching of identical requests (career recommendations keyed by profile hash) — optional.
- Daily per-user limits.

## 12. Evaluation
- Manual review of outputs during dev.
- Unit tests for prompt builders and parsers.
- Integration tests with mocked provider.