# 022 — Single-User Password Authentication

Date: 2026-12-24

## Checklist

- [x] Add HMAC-SHA256 signed HttpOnly session helpers & constant-time password verification (`src/lib/auth/session.ts`)
- [x] Add auth endpoints: `/api/auth/login`, `/api/auth/logout`, `/api/auth/status`
- [x] Add in-memory per-IP login rate limit (`8` failed attempts / `60s`)
- [x] Protect `/` (`src/app/page.tsx` server redirect to `/login`) and API routes (`/api/tasks`, `/api/canvases`, `/api/canvases/[id]`)
- [x] Leave `/api/health` (`KEEPALIVE_SECRET`) and `/api/v1/*` (`TASKRY_API_KEY`) unchanged
- [x] Create `/login` page & client form (`src/app/login/page.tsx`, `src/components/auth/login-form.tsx`)
- [x] Add `Sign out` button in `TaskryWorkspace` sidebar when `TASKRY_APP_PASSWORD` is configured
- [x] Document `TASKRY_APP_PASSWORD` and `TASKRY_SESSION_SECRET` in `.env.example`
- [x] Add unit tests in `tests/auth-session.test.ts` (4 tests)

## Change Description

Added optional single-user password authentication using HttpOnly HMAC-SHA256 signed session cookies with zero database schema changes. When `TASKRY_APP_PASSWORD` is unset, Taskry stays in open-access mode (consistent with `TASKRY_API_KEY` and `KEEPALIVE_SECRET`).

## Files Added / Modified

- `src/lib/auth/session.ts` (NEW)
- `src/app/api/auth/login/route.ts` (NEW)
- `src/app/api/auth/logout/route.ts` (NEW)
- `src/app/api/auth/status/route.ts` (NEW)
- `src/components/auth/login-form.tsx` (NEW)
- `src/app/login/page.tsx` (NEW)
- `src/app/page.tsx` — server-side session check & redirect to `/login`
- `src/app/api/tasks/route.ts` — guarded with `checkAppAuth` (keeps optional `request?: Request` for existing unit test compatibility)
- `src/app/api/canvases/route.ts` — guarded with `checkAppAuth`
- `src/app/api/canvases/[id]/route.ts` — guarded with `checkAppAuth`
- `src/components/layout/taskry-workspace.tsx` — added `authEnabled` prop & `Sign out` button
- `.env.example` — documented `TASKRY_APP_PASSWORD` and `TASKRY_SESSION_SECRET`
- `tests/auth-session.test.ts` (NEW)

## Verification

- `pnpm typecheck` — passed (0 errors)
- `pnpm lint` — passed (0 errors)
- `pnpm test` — passed (**23 files, 107 tests**)
- `pnpm build` — passed (Turbopack; `/login`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/status` registered)

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Session signing, tampering rejection, expiration, cookie parsing, and open/locked `checkAppAuth` behavior | Passed (`tests/auth-session.test.ts`, 4/4) |
| 2 | Live browser check with `TASKRY_APP_PASSWORD` set (redirect to `/login`, wrong password error, valid login, logout) | Not tested (no live browser run in this session) |
