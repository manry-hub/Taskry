# Security Plan — Taskry

> **Status:** `PLANNING` — New Project Mode. Updated 2026-12-06 to reflect user decision omitting app-level authentication.
> **Purpose:** Security controls, secret handling, PWA cache safety, input/output hygiene, and monitoring. (Identity and integration permission scope live in [AUTHENTICATION.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/AUTHENTICATION.md) and [AUTHORIZATION.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/AUTHORIZATION.md).)

## 1. Secret Handling & Environment Isolation

| Secret / Config | Sensitivity | Storage | Exposure Rule |
| --- | --- | --- | --- |
| `DATABASE_URL` | Critical | Vercel / local `.env` | Server-only. Never logged, returned in API responses, or prefixed with `NEXT_PUBLIC_`. |
| `KEEPALIVE_SECRET` | High | Vercel env + GitHub Actions Secret | Optional bearer token for `GET /api/health`; compared with `timingSafeEqual` and never logged or exposed to client code. |

*(Note: `TASKRY_ACCESS_PASSWORD` and `TASKRY_SESSION_SECRET` are omitted because app-level auth was removed by user decision.)*

---

## 2. Boundary & Application Controls

| Control Area | Planned Mitigation |
| --- | --- |
| Public Endpoint Exposure | `/api/tasks` has no in-app login gate (accepted by user decision); enable Vercel Deployment Protection or keep deployment URL private if untrusted traffic is a concern. |
| Input Validation | Validate all `PUT /api/tasks` payloads and manual JSON imports against strict Zod schemas before GitHub API calls; enforce reasonable body-size limits. |
| XSS / Markdown Safety | Task titles/descriptions (`Markdown`) must be rendered via a safe React Markdown pipeline without raw `dangerouslySetInnerHTML` or unsanitized HTML passthrough. |
| PWA Service Worker Cache | `@serwist/next` Service Worker must cache static app-shell assets only. **Never cache `/api/*` responses** in shared Cache Storage. |
| Error Handling | Return generic, safe error messages to clients (`400`, `409`, `500`); never leak `GITHUB_TOKEN`, stack traces, or internal env values. |

---

## 3. Audit & Monitoring

- **Data Audit Trail:** Every `PUT /api/tasks` creates a Git commit in the private GitHub repository, providing an immutable version history of data mutations.
- **Runtime Logging:** Vercel function logs should record GitHub API errors (`409`, `401`, `403`, `429`, `5xx`) for diagnostics without logging secrets.

---

## 4. Open Questions

1. **CSP & Security Headers:** Which Content-Security-Policy and `next.config.*` security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`) will be configured for Vercel production?
