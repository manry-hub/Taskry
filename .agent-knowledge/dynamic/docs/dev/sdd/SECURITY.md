# Security Plan — Taskry

> **Status:** `IMPLEMENTED` — Updated 2026-12-25 following pre-launch security audit remediation (`024-security-audit-fixes`).
> **Purpose:** Security controls, secret handling, TLS, HTTP headers, input/output hygiene, and dependency posture. (Identity lifecycle lives in [AUTHENTICATION.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/AUTHENTICATION.md).)

## 1. Secret Handling & Environment Isolation

| Secret / Config | Sensitivity | Storage | Exposure Rule |
| --- | --- | --- | --- |
| `DATABASE_URL` | Critical | Local `.env` / host env | Server-only. Never logged, returned in API responses, or prefixed with `NEXT_PUBLIC_`. |
| `DATABASE_SSL_CA` | Medium | Local `.env` / host env | Optional PEM CA cert for PostgreSQL hosts using private/self-signed CAs. |
| `TASKRY_APP_PASSWORD` | Critical | Local `.env` / host env | Single-user login password. Compared with SHA-256 + `timingSafeEqual`. |
| `TASKRY_SESSION_SECRET` | Critical | Local `.env` / host env | HMAC-SHA256 signing key for `taskry_session` cookie. Required (32+ chars) in production. |
| `TASKRY_API_KEY` | High | Local `.env` / host env | Bearer secret for `/api/v1/*`; compared with `timingSafeEqual`. |
| `KEEPALIVE_SECRET` | High | Host env + GitHub Actions Secret | Bearer secret for `GET /api/health` (fallback: `CRON_SECRET`); compared with `timingSafeEqual`. |
| `TASKRY_ALLOW_OPEN_ACCESS` | High | Host env | Set to `"true"` **only** to intentionally allow unauthenticated open access in production. |

---

## 2. Boundary & Application Controls

| Control Area | Implemented Mitigation |
| --- | --- |
| Fail-Closed Production Defaults | Outside production (`NODE_ENV !== "production"`), unset secrets allow local open access. In production, `isAppAuthEnabled()` and `isOptionalBearerAuthorized()` fail closed unless `TASKRY_ALLOW_OPEN_ACCESS=true`. |
| Database TLS Verification | `buildPoolConfig()` in `src/lib/db/postgres.ts` enforces `ssl: { rejectUnauthorized: true }` for all non-local PostgreSQL URLs (with optional `DATABASE_SSL_CA`), skipping SSL only for `localhost`/`127.0.0.1` or `sslmode=disable`. |
| CSRF & Origin Validation | `isSameOriginRequest()` in `src/lib/auth/session.ts` rejects cross-origin `POST`/`PUT`/`PATCH`/`DELETE` requests when `Origin` does not match `Host` (`403`) on `checkAppAuth`, `/api/auth/login`, and `/api/auth/logout`. |
| Cookie Safety | `taskry_session` is `HttpOnly`, `SameSite=Lax`, `Secure` in production, `Path=/`, 7-day TTL. `readCookieFromHeader()` guards `decodeURIComponent()` against malformed percent-encoding. |
| Login Rate Limiting | `POST /api/auth/login` limits failures to 8 attempts / 60s per client key (prefers `x-vercel-forwarded-for`, `x-real-ip`, then rightmost `x-forwarded-for` hop), prunes expired keys, and caps the in-memory `Map` at `5_000` entries. |
| Input & Payload Validation | Zod validates all `/api/tasks`, `/api/canvases*`, `/api/v1/*`, and `/api/auth/login` payloads. `PUT /api/tasks` enforces a **5 MB** cap before JSON parsing; canvases enforce `MAX_CANVAS_SCENE_BYTES` (**5 MB**). Duplicate canvas IDs (`23505`) return `409 Conflict`. |
| SQL & XSS Hygiene | All PostgreSQL queries use parameterized `$1..$n` placeholders. `react-markdown` uses only `remark-gfm` (no `rehypeRaw`). `sanitizeExternalUrl()` and `sanitizeLinkUrl()` block unsafe schemes (`javascript:`, `data:`) and enforce `rel="noopener noreferrer"`. |
| Security Headers | `next.config.ts` sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `Permissions-Policy`, and `Content-Security-Policy`. API routes set `Cache-Control: no-store, max-age=0`. |
| Error Handling | `api-errors.ts` and `canvas-route-errors.ts` return generic safe errors (`400`, `401`, `403`, `404`, `409`, `413`, `429`, `500`, `502`, `503`) without leaking stack traces, SQL errors, or secrets. |
| PWA Service Worker Cache | `@serwist/turbopack` precaches static app-shell assets only. |

---

## 3. Supply Chain & Dependency Hygiene

- `pnpm audit --json` (2026-12-24 after remediation): **0 critical, 0 high, 0 moderate, 1 low** (remaining: transitive `katex@0.16.47` inside `@excalidraw/excalidraw > @excalidraw/mermaid-to-excalidraw > mermaid`).
- Transitive security overrides are pinned in `pnpm-workspace.yaml` (`lodash-es`, `nanoid@3.3.3`, `nanoid@4.0.2`, `semver@7.8.5`).

---

## 4. Residual Risks & Operational Checks

1. **Git-history secret scanning:** Run `gitleaks detect --source=. --redact --no-banner` or `trufflehog git file://. --only-verified` locally (not installed in automated sandbox).
2. **Distributed rate limiting:** Login rate limiting uses an in-memory `Map` (bounded, pruned, but per-instance). For multi-instance deployments, consider Redis/PostgreSQL-backed throttling.
3. **Session revocation:** `taskry_session` tokens are stateless HMAC tokens (7-day TTL); logout clears the browser cookie only. Rotating `TASKRY_SESSION_SECRET` invalidates all active sessions immediately.
4. **Single-user scope:** No multi-tenant `user_id` column exists yet. If multi-user accounts are introduced, all queries and tables must enforce row-level ownership.
