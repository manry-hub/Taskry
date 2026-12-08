# 011 — Migrate Canonical Storage from GitHub JSON to PostgreSQL

Date: 2026-12-08

## Checklist

- [x] Create `feature/postgres-storage` branch from `develop` and install `pg` + `@types/pg`
- [x] Implement `src/lib/db/postgres.ts` (`taskry_state` JSONB + atomic `version` OCC + managed SSL support)
- [x] Update `src/app/api/tasks/route.ts` and `.env.example`; delete obsolete `src/lib/github/` and `tests/github-storage.test.ts`
- [x] Add `tests/postgres-storage.test.ts`, `ADR-004`, and update `DATABASE.md`, `TECHNOLOGYSTACK.md`, `ARCHITECTURE.md`, `SECURITY.md`
- [x] Verify `pnpm test` (28/28), `pnpm typecheck`, `pnpm lint`, `pnpm build`, and live PostgreSQL + Playwright E2E

## Change Description

Migrated Taskry's canonical storage from GitHub Contents API (`data/tasks.json`) to PostgreSQL (`DATABASE_URL`) using `pg`, eliminating Vercel rebuild loops on task/note saves while preserving `/api/tasks` `409` optimistic concurrency and IndexedDB offline sync.

## Modified Files

- `package.json`, `pnpm-lock.yaml`, `.env.example`, `src/app/api/tasks/route.ts` — edit
- `src/lib/db/postgres.ts`, `tests/postgres-storage.test.ts`, `.agent-knowledge/dynamic/docs/notes/ADR-004-postgresql-jsonb-storage.md`, `.agent-knowledge/dynamic/reports/tasks/011-postgres-storage-migration.md` — add
- `src/lib/github/{client.ts,storage.ts}`, `tests/github-storage.test.ts` — delete
- `.agent-knowledge/dynamic/docs/notes/ADR-001-github-contents-api-json-storage.md`, `.agent-knowledge/dynamic/docs/dev/sdd/{ARCHITECTURE.md,DATABASE.md,SECURITY.md,TECHNOLOGYSTACK.md}` — edit

## Review

- Result: PostgreSQL storage migration complete and verified against live `DATABASE_URL`.
- Verification: `pnpm test` (28/28), `pnpm typecheck` (0), `pnpm lint` (0), `pnpm build` (succeeded), live PostgreSQL + Playwright E2E (`getStatus: 200`, `put1Status: 200`, `persistedFromPostgres: true`, `put2Status: 200`, `0` console errors).
- Follow-up: Add `DATABASE_URL` in Vercel Project Settings → Environment Variables, then commit/merge/push.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Tier 1 tests (`28/28`), typecheck, lint, build | Pass |
| 2 | Live PostgreSQL + Playwright E2E (`GET`, `PUT`, IndexedDB clear + reload, `DELETE`) | Pass |
