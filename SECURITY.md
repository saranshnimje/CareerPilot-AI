# CareerPilot AI — Security Architecture

## 1. Core Principle
The frontend is an untrusted client. All authentication, authorization, business logic, and data access execute server-side. Frontend checks are UX only.

## 2. Authentication
- Auth.js (NextAuth v5) with credentials provider.
- Passwords hashed with bcrypt (cost >= 10) or argon2.
- Session strategy: JWT or DB sessions. MVP: DB sessions for revocation; or JWT with short expiry + refresh. Decision: DB sessions (Session table) for simplicity and revocation.
- Secure cookies: HttpOnly, Secure (prod), SameSite=Lax.
- CSRF protection via Auth.js + SameSite cookies.
- Email verification optional (configurable).
- Password reset via time-limited single-use token.

## 3. Authorization
- Every Route Handler / Server Action calls `requireUser()` → throws 401 if no session.
- Ownership: services filter all queries by `session.user.id`. Never accept userId from request body/query for authorization.
- Role-based: `User.role` (STUDENT/ADMIN). Admin endpoints separate and guarded.
- Cross-user access tests in integration suite.

## 4. Input Validation
- Zod schemas at all boundaries (API input, form data, AI output).
- Reject unknown fields where appropriate.
- Sanitize text for XSS (React escapes by default; avoid dangerouslySetInnerHTML).
- Limit payload sizes (body parser limits).

## 5. Database Safety
- Prisma parameterized queries (no raw SQL with user input).
- Transactions for multi-step writes.
- Constraints & FKs enforce integrity.
- No raw DB errors to client.

## 6. Rate Limiting
- Per-IP and per-user limits on auth endpoints (login/register/reset).
- Per-user limits on AI endpoints.
- Implement in middleware or per-route (in-memory for MVP; Redis optional).

## 7. Secrets Management
- All secrets via env vars; never committed.
- `.env.example` documents required vars with placeholders.
- No API keys in client bundle (only `NEXT_PUBLIC_` for truly public config; AI keys never public).
- Rotate on suspected leak.

## 8. AI-Specific Security
- Prompt injection defense: system prompt fixed; user content delimited and treated as data.
- AI output validated (Zod) + business-rule checks (ids exist, no privileged actions).
- AI cannot execute actions; only suggest; user confirms.
- No exposure of system prompts or secrets.
- Log usage without full PII.

## 9. Error Handling
- Generic error messages to client; detailed logs server-side.
- No stack traces in production.
- 404 vs 403: avoid leaking existence of other users' resources (return 404).

## 10. Data Privacy
- Student data scoped to user.
- Export/delete account (future; MVP can support delete).
- No third-party analytics with PII without consent.

## 11. Headers & Transport
- HTTPS in production.
- Security headers: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, HSTS.
- Configure via Next.js headers or middleware.

## 12. Dependency Security
- Lockfile committed; audit with `npm audit`/`pnpm audit` periodically.
- Minimal dependencies.

## 13. Testing
- Security tests: unauthorized access, cross-user access, invalid session, input manipulation, rate limiting, AI output validation. See DEVELOPMENT_ROADMAP Phase 10.