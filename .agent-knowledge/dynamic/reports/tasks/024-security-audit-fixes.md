# 024 — Security Audit Remediation

Date: 2026-12-24

## Checklist

- [x] Create feature branch `feature/security-audit-fixes` from `develop`.
- [x] Enforce PostgreSQL TLS certificate verification (`rejectUnauthorized: true`) with optional `DATABASE_SSL_CA`.
- [x] Fail closed in production when auth/API/health env secrets are unset (opt-in open access via `TASKRY_ALLOW_OPEN_ACCESS=true`).
- [x] Harden session signing key policy in production, shorten session TTL from 30 days to 7 days, handle malformed cookie percent-encoding safely.
- [x] Add CSRF `Origin` validation for unsafe HTTP methods on cookie-authenticated routes (`checkAppAuth`, `login`, `logout`).
- [x] Add `Strict-Transport-Security`, `Permissions-Policy`, and `Content-Security-Policy` headers in `next.config.ts`.
- [x] Harden login rate limiter (`pruneExpiredAttempts`, `MAX_TRACKED_KEYS = 5_000`, prefer platform/rightmost proxy IP headers, return `503` on session config errors).
- [x] Enforce 5 MB request payload cap on `PUT /api/tasks` and map duplicate canvas IDs (`23505`) to `409 Conflict`.
- [x] Upgrade `next`/`eslint-config-next` (`16.2.10` → `16.5.3`) and `vitest` (`3.2.7` → `5.1.2`), and add targeted transitive overrides in `pnpm-workspace.yaml`.
- [x] Re-run `pnpm audit --json`, `pnpm test`, `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Change Description

Remediated all approved findings from the read-only pre-launch security audit on branch `feature/security-audit-fixes`. Existing test baselines under `tests/` were kept completely intact.

### Dependency Change Report

| Package | Type | Before | After | Reason |
| --- | --- | --- | --- | --- |
| `next` | dependency | `16.2.10` | `16.5.3` | Fixes 5 Critical, 6 High, and multiple Moderate CVEs (incl. Image Optimization RCE/SSRF, Server Action DoS, cache/cookie issues). |
| `eslint-config-next` | devDependency | `16.2.10` | `16.5.3` | Kept aligned with `next`. |
| `vitest` | devDependency | `3.2.7` | `5.1.2` | Fixes 2 Critical `tinypool` advisories and `@vitest/mocker` Moderate advisories. |
| `lodash-es@4.17.21` (override) | transitive | `4.17.21` | `>=4.18.1` | Fixes `GHSA-r5fr-rjxr-66jc` (High) and `GHSA-xxjr-mmjv-4gpg` (Moderate). |
| `nanoid@3.3.3` (override) | transitive | `3.3.3` | `3.3.18` | Fixes 3 High and 1 Moderate `nanoid` 3.x advisories without breaking CJS callers. |
| `nanoid@4.0.2` (override) | transitive | `4.0.2` | `>=5.1.16` | Fixes 3 High and 1 Moderate `nanoid` 4.x advisories. |
| `semver@7.8.5` (override) | transitive | `7.8.5` | `>=7.8.6` | Fixes `GHSA-rfgr-cjwv-66j6` (Moderate ReDoS). |

- **Audit delta (`pnpm audit --json`)**:
  - Before: `7 critical, 18 high, 22 moderate, 2 low`
  - After: `0 critical, 0 high, 0 moderate, 1 low` (only transitive `katex@0.16.47` inside `@excalidraw/excalidraw > @excalidraw/mermaid-to-excalidraw > mermaid`; left un-overridden to avoid breaking Mermaid KaTeX API compatibility across `0.16` → `0.18`).

## Modified Files

- `src/lib/db/postgres.ts` — edit (remove `sslmode` stripping & `rejectUnauthorized: false`; add optional `DATABASE_SSL_CA`)
- `src/lib/auth/session.ts` — edit (fail-closed production auth helper `isOpenAccessAllowed`, 7-day TTL, require 32+ char `TASKRY_SESSION_SECRET` in production, safe `decodeURIComponent`, `isSameOriginRequest` CSRF guard)
- `src/lib/db/api-auth.ts` — edit (reuse `isOpenAccessAllowed()` so unset bearer secret fails closed in production)
- `src/app/api/health/route.ts` — edit (reuse `isOptionalBearerAuthorized()` for consistent fail-closed behavior)
- `src/app/api/auth/login/route.ts` — edit (CSRF origin check, bounded/pruned rate-limit `Map`, safer client-IP extraction, separate `400` parse vs `503` config errors)
- `src/app/api/auth/logout/route.ts` — edit (CSRF origin check)
- `src/app/api/tasks/route.ts` — edit (5 MB payload cap before JSON parse + `400` on `SyntaxError`)
- `src/lib/db/canvas.ts` — edit (add `CanvasConflictError` and catch PG `23505` unique violation)
- `src/lib/db/canvas-route-errors.ts` — edit (map `CanvasConflictError` to `409`)
- `next.config.ts` — edit (add `Strict-Transport-Security`, `Permissions-Policy`, `Content-Security-Policy`)
- `.env.example` — edit (document `DATABASE_SSL_CA`, `TASKRY_ALLOW_OPEN_ACCESS`, and 32+ char `TASKRY_SESSION_SECRET`)
- `package.json` — edit (`next`, `eslint-config-next`, `vitest`)
- `pnpm-lock.yaml` — edit (updated lockfile)
- `pnpm-workspace.yaml` — edit (targeted transitive `overrides`)
- `.agent-knowledge/dynamic/reports/tasks/024-security-audit-fixes.md` — add

## Review

- Result: Completed all approved security hardening edits and dependency upgrades on `feature/security-audit-fixes`.
- Verification:
  - `pnpm audit --json`: `0 critical, 0 high, 0 moderate, 1 low`
  - `pnpm test` (`vitest run v5.1.2`): **23/23 test files passed (107/107 tests)**
  - `pnpm typecheck` (`tsc --noEmit`): **0 errors**
  - `pnpm lint` (`eslint`): **0 errors** (2 pre-existing warnings in `login-form.tsx` and `taskry-workspace.tsx`)
  - `pnpm build` (`next build` 16.5.3 Turbopack + Serwist): **succeeded**
  - `git diff --stat -- tests/`: empty (test baselines untouched)
- Follow-up:
  - Before deploying to production, ensure `TASKRY_APP_PASSWORD`, `TASKRY_SESSION_SECRET` (32+ chars), `TASKRY_API_KEY`, and `KEEPALIVE_SECRET` are set in production env (and `DATABASE_SSL_CA` if your PostgreSQL host uses a custom/self-signed CA).
  - Run `gitleaks detect --source=. --redact --no-banner` or `trufflehog git file://. --only-verified` locally to complete git-history secret scanning (tools not installed in this sandbox).
  - When ready, verify live CSP compatibility with Excalidraw and Serwist in a running browser session.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Automated unit/integration suite (`pnpm test`) | Pass (107/107) |
| 2 | Production build (`pnpm build`) | Pass |
| 3 | Live browser check (Excalidraw/Serwist under new CSP + PostgreSQL TLS handshake) | Not tested (no live DB/browser session executed in this turn) |
