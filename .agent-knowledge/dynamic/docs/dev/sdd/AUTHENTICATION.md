# Authentication Plan — Taskry

> **Status:** `IMPLEMENTED` — Updated 2026-12-25 to reflect single-user `HttpOnly` cookie auth, `/api/v1/*` bearer auth, `/api/health` keep-alive auth, and production fail-closed defaults.
> **Purpose:** Human and service identities, session mechanics, and credential lifecycle.

## 1. Identities

| Identity | Type | Credential Source | Protected Surface |
| --- | --- | --- | --- |
| Primary Owner | Human (Single User) | `TASKRY_APP_PASSWORD` → signed `taskry_session` cookie | Workspace routes (`/`, `/notes`, `/canvas`, `/quiz`, `/settings`), `/api/tasks`, `/api/canvases*` |
| REST API Client | Service / Automation | `TASKRY_API_KEY` (`Authorization: Bearer <key>`) | `/api/v1/tasks*`, `/api/v1/notes*` |
| Keep-Alive Workflow | Service (GitHub Actions) | `KEEPALIVE_SECRET` (fallback `CRON_SECRET`) (`Authorization: Bearer <secret>`) | `GET /api/health` |

---

## 2. Human Authentication Flow

1. **Login (`POST /api/auth/login`)**
   - Rejects cross-origin requests (`isSameOriginRequest()`).
   - Rate-limits failed attempts (8 per 60s per client key; bounded `Map`).
   - Validates password with Zod (`min(1).max(500)`) and verifies against `TASKRY_APP_PASSWORD` using SHA-256 + `crypto.timingSafeEqual`.
   - Issues an HMAC-SHA256 signed token (`<base64url({ exp })>.<sig>`) in `taskry_session` (`HttpOnly`, `SameSite=Lax`, `Secure` in production, `Path=/`, 7-day TTL).
2. **Session Verification**
   - Server Components (`WorkspaceLayout`, `LoginPage`) call `hasValidServerSession()`.
   - API routes (`/api/tasks`, `/api/canvases*`) call `checkAppAuth(request)` (also enforces same-origin CSRF check for unsafe methods).
   - `GET /api/auth/status` returns `{ authEnabled, authenticated }`.
3. **Logout (`POST /api/auth/logout`)**
   - Rejects cross-origin requests (`isSameOriginRequest()`).
   - Clears `taskry_session` with `maxAge: 0`.
4. **Signing Key Policy (`getSigningKey`)**
   - In production (`NODE_ENV === "production"`), `TASKRY_SESSION_SECRET` is **required** and must be **at least 32 characters**.
   - Outside production, falls back to `sha256("taskry-session:" + TASKRY_APP_PASSWORD)` for local convenience.

---

## 3. Fail-Closed vs. Local Open Mode

- **Development / Test (`NODE_ENV !== "production"`):** Unset `TASKRY_APP_PASSWORD`, `TASKRY_API_KEY`, or `KEEPALIVE_SECRET` allows open local access.
- **Production (`NODE_ENV === "production"`):** Unset secrets **fail closed** (return `401` / redirect to `/login`) unless `TASKRY_ALLOW_OPEN_ACCESS=true` is explicitly set.

---

## 4. Credential Lifecycle

- Rotate `TASKRY_SESSION_SECRET` in hosting env vars to immediately invalidate all issued session cookies.
- Rotate `TASKRY_APP_PASSWORD`, `TASKRY_API_KEY`, and `KEEPALIVE_SECRET` (plus GitHub Actions Secret) independently per service surface.
- Never commit `.env` or store secrets with `NEXT_PUBLIC_`.
