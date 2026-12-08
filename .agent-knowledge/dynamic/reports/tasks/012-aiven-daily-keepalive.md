# 012 — Aiven PostgreSQL Daily Keep-Alive

Date: 2026-12-08

## Checklist

- [x] Add lightweight read-only `checkDatabaseHealth()` helper in `src/lib/db/postgres.ts`
- [x] Implement `GET /api/health` route handler with `no-store` cache headers and optional `KEEPALIVE_SECRET` bearer guard
- [x] Document optional `KEEPALIVE_SECRET` in `.env.example`
- [x] Add `.github/workflows/daily-db-keepalive.yml` with `1x/day` schedule, `0–30m` randomized jitter, and `workflow_dispatch`
- [x] Add unit tests in `tests/health-route.test.ts` and verify against live Aiven PostgreSQL

## Change Description

Added a once-daily keep-alive mechanism for Taskry's Aiven PostgreSQL instance so the database does not suspend due to inactivity. Instead of fixed-second pings or write mutations that could trigger `409` conflicts, a GitHub Actions workflow waits a randomized `0–1799` second jitter on scheduled runs and performs a standard HTTPS `GET /api/health` request that executes a read-only `SELECT version FROM taskry_state WHERE id = 'default'`.

## Modified Files

- `src/lib/db/postgres.ts` — edit (added `checkDatabaseHealth()`)
- `src/app/api/health/route.ts` — add
- `.env.example` — edit (documented `KEEPALIVE_SECRET`)
- `.github/workflows/daily-db-keepalive.yml` — add
- `tests/health-route.test.ts` — add
- `.agent-knowledge/dynamic/docs/dev/sdd/ARCHITECTURE.md` — edit
- `.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md` — edit
- `.agent-knowledge/dynamic/docs/dev/sdd/SECURITY.md` — edit

## Review

- Result: Completed and verified.
- Verification:
  - `pnpm test`: 9 test files / 32 tests passed (`tests/health-route.test.ts`: 4/4).
  - `pnpm typecheck`: passed (`0` errors).
  - `pnpm lint`: passed (`0` errors).
  - `pnpm build`: passed (production build includes `ƒ /api/health`).
  - Live `GET /api/health` check against Aiven PostgreSQL via `.env`: returned `HTTP/1.1 200 OK` with `{"ok":true,"hasState":true,...}`.
- Follow-up: Commit and merge `feature/postgres-storage` when authorized by the user.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | `GET /api/health` returns `200 OK` with read-only query against live Aiven PostgreSQL | Pass |
| 2 | GitHub Actions `Daily Database Keep-Alive` manual `workflow_dispatch` run after push to GitHub | Pending push to remote |
