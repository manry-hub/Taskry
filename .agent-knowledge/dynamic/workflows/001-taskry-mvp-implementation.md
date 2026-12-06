# Implementation Workflow 001: Taskry MVP Implementation

**Status:** `COMPLETE`  
**Target Outcome:** Production-ready, offline-capable, installable Taskry weekly planner PWA deployed on Vercel using GitHub Contents API (`data/tasks.json`) as canonical storage, IndexedDB for offline resilience, and `orbit-template`-aligned UI (`DESIGN.md`).  
**Owner:** Taskry Engineering  
**References:**

- [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md)
- [PRD.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/PRD.md)
- [ARCHITECTURE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/ARCHITECTURE.md)
- [TECHNOLOGYSTACK.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/TECHNOLOGYSTACK.md)
- [DATABASE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md)
- [SECURITY.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/SECURITY.md)
- [ADR-001](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-001-github-contents-api-json-storage.md), [ADR-002](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-002-single-password-httponly-session.md), [ADR-003](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-003-indexeddb-offline-queue-and-sha-occ.md)
- [DESIGN.md](file:///home/ughway/Debiancode/Myprojects/Taskry/DESIGN.md)

---

## 1. Objective and Scope

### Objective

Build the Taskry MVP from scratch in Next.js App Router (TypeScript strict mode, `pnpm`) with zero conventional database, delivering full weekly planning, task/subtask/list/recurring management, debounced GitHub JSON sync with SHA `409` conflict resolution, IndexedDB offline queuing, JSON export/import, and `@serwist/next` PWA installability.

### In Scope

- Next.js App Router bootstrap with `pnpm`, Tailwind CSS v4, `shadcn/ui` (`radix-luma`, `neutral`), `Inter` font, `next-themes`, and `lucide-react`.
- Zod `schemaVersion: 1` validation contracts and TypeScript domain types.
- Server-side GitHub Contents API client + `GET /api/tasks` (auto-seed if missing) + `PUT /api/tasks` (SHA OCC).
- Client-side IndexedDB cache/pending-queue + debounced autosave + `409` auto-merge (`id` + `updatedAt`) with "Keep Local / Use Remote" collision modal.
- 7-day Monday–Sunday weekly planner (`dnd-kit`), task/subtask/list CRUD, Markdown descriptions, recurring tasks, search/filtering, and productivity overview.
- Versioned JSON export and Zod-validated import with merge/replace confirmation.
- `@serwist/next` PWA manifest + Service Worker (static shell only; `/api/*` excluded from cache).
- Automated unit/integration tests and isolated QA verification (desktop/tablet/mobile, offline/online, `409` conflict).

### Out of Scope

- App-level password/session authentication (`/api/auth/*`, `TASKRY_ACCESS_PASSWORD`, `TASKRY_SESSION_SECRET`) per user decision (`ADR-002`).
- Conventional SQL/NoSQL databases, ORMs, or Redis.
- Multi-user accounts, RBAC, push notifications, and i18n.

### Assumptions and Open Questions

- **Open Decisions to Confirm Before/During Execution:**
  1. Exact `priority` enum and `recurringRule` schema fields, plus virtual vs. materialized recurring task instances.
  2. List deletion behavior (`Task.listId = null` vs. cascade delete).
  3. Task editor surface on desktop (side sheet vs. centered modal) and default card density.
  4. Staging/preview GitHub branch isolation and Vercel production CSP/security headers.

---

## 2. Staged Execution Plan

### Stage 1: Project Bootstrap & Design System Foundation

**Objective:** Initialize a clean, buildable Next.js + TypeScript + `shadcn/ui` workspace aligned with `DESIGN.md` and `TECHNOLOGYSTACK.md` on a dedicated feature branch.

1. Verify Git branch and create `feature/taskry-mvp` (never develop directly on `main` per `LESSON.md`).
2. Initialize Next.js App Router with `pnpm` and strict `tsconfig.json` (`strict: true`).
3. Configure Tailwind CSS v4, `shadcn/ui` (`radix-luma`, `neutral` base, `lucide-react`), OKLCH light/dark tokens in `globals.css`, `Inter` font, and `ThemeProvider` (`next-themes`) referencing `.reference/ui/orbit-template`.
4. Add `.env.example` documenting server-only `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH`, `GITHUB_DATA_FILE` (zero `NEXT_PUBLIC_*` secrets) and configure baseline security headers in `next.config.*`.
5. Set up unit test runner (e.g., Vitest) and verify `pnpm lint` and `pnpm build`.

**Exit Criteria:**

- [x] Working feature branch created; `pnpm build`, `pnpm lint`, and initial test runner pass cleanly.
- [x] Light/dark theme tokens and `Inter` typography render without console errors.

### Stage 2: Domain Schemas & GitHub Storage BFF

**Objective:** Implement strict Zod contracts and server-side GitHub Contents API persistence with SHA concurrency and auto-seeding.

1. Define TypeScript types and Zod schemas (`src/types/`, `src/lib/validations/`) for `schemaVersion: 1` root document, `Task`, `TaskList`, `Subtask`, and `recurringRule`.
2. Implement `src/lib/github/client.ts` and `src/lib/github/storage.ts` using server-only `GITHUB_TOKEN` to read, auto-seed (if `404` on initial read), and commit base64-encoded JSON with expected `sha`.
3. Implement `GET /api/tasks` and `PUT /api/tasks` Route Handlers with Zod validation, safe error mapping (`400`, `409`, `500`), and zero secret leakage.
4. Write unit/integration tests for Zod validation, auto-seed behavior, no-op/diff handling, and HTTP `409` SHA conflict propagation (mocking GitHub API).

**Exit Criteria:**

- [x] `GET /api/tasks` and `PUT /api/tasks` pass mocked integration tests for happy path, invalid payload (`400`), missing-file auto-seed, and SHA mismatch (`409`).
- [x] No `GITHUB_TOKEN` or internal stack traces appear in client bundles or API error payloads.

### Stage 3: Offline IndexedDB Store & Sync Engine

**Objective:** Guarantee zero local data loss offline and conflict-safe synchronization when online.

1. Implement `src/lib/db/indexed-db.ts` storing the cached `tasks.json` document, last-known remote `sha`, and pending-operation queue.
2. Implement `src/lib/sync/` and hooks for debounced autosave, no-op payload comparison (avoiding empty GitHub commits), and `saving` / `saved` / `offline` / `error` status states.
3. Implement `409` conflict recovery: refetch latest remote document + SHA, auto-merge non-conflicting tasks by `id` + `updatedAt`, and surface same-task collisions to a **"Keep Local / Use Remote"** resolution state—never blind retry with stale SHA.
4. Write unit tests covering offline queue persistence, online replay, no-op skip, auto-merge, and same-task collision detection.

**Exit Criteria:**

- [x] Offline edits survive simulated reload and replay on reconnect.
- [x] `409` unit tests verify zero silent overwrites and accurate collision detection.

### Stage 4: App Shell, Weekly Planner & Core Features

**Objective:** Deliver the complete responsive Taskry UI and productivity features per `PRD.md` and `DESIGN.md`.

1. Build `AppLayout` (`SidebarProvider`, `AppSidebar`, `AppHeader` with week navigation, search/filter bar, sync status pill, theme toggle) with desktop/tablet/mobile responsiveness and zero horizontal viewport overflow.
2. Build the 7-day Monday–Sunday weekly planner with current-day highlight, daily completed/pending counts, quick-add per day, and `dnd-kit` drag-and-drop within and across days.
3. Implement Task CRUD (Markdown descriptions, `startTime`/`endTime`, priority, color, due date, duplicate), Subtasks with automatic progress calculation, Custom Lists CRUD, Recurring Tasks (daily, weekly, monthly, weekdays, custom intervals without duplicates), Search & Filters, and Productivity Overview metrics.
4. Build empty, loading (skeleton), error, offline, and `409` **"Keep Local / Use Remote"** conflict modal states with full keyboard accessibility.

**Exit Criteria:**

- [x] All `US-003`–`US-011` flows work end-to-end against local state/IndexedDB and `/api/tasks`.
- [x] Desktop, tablet, and mobile layouts render with zero horizontal overflow in light and dark themes.

### Stage 5: JSON Backup/Restore, PWA (`@serwist/next`) & Verification

**Objective:** Complete portable backup/restore, installable PWA packaging, and full multi-tier verification.

1. Implement JSON Export (full `schemaVersion: 1` + `metadata` download) and JSON Import (Zod validation, schema check, explicit confirmation for replace or merge, and sync to GitHub).
2. Configure Web App Manifest, icons (placeholder SVG/PNG until final artwork), and `@serwist/next` Service Worker caching static app-shell assets only (**strictly excluding `/api/*` from Cache Storage**).
3. Run Tier 1 checks (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`) and verify `git diff --stat`.
4. Dispatch Tier 2 isolated QA/Playwright verification (per `ORCA-ORCHESTRATION.md`) covering E2E task CRUD, offline/online sync, `409` conflict resolution, JSON import/export, PWA manifest/SW cache boundaries, and responsive/theme/a11y checks.
5. Prepare production Vercel deployment checklist (server env vars + optional Vercel Deployment Protection).

**Exit Criteria:**

- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass with zero errors.
- [x] Isolated QA / Playwright verification passes across desktop/mobile, light/dark themes, offline replay, and `/api/*` SW cache exclusion.

---

## 3. Dependencies, Risks, and Rollback

### Dependencies

- Private GitHub repository and fine-grained PAT (`GITHUB_TOKEN` with `Contents: Read & write`) for integration/deployment validation.
- Resolution of Stage 1–4 Open Decisions (or documented defaults confirmed by user).

### Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Public `/api/tasks` exposure without app-level auth | High (if URL leaks) | Keep deployment URL private or enable Vercel Deployment Protection; never expose `GITHUB_TOKEN` to client. |
| Service Worker caching `/api/tasks` stale data | High | Explicitly configure Serwist runtime caching rules to bypass/NetworkOnly `/api/*` routes and verify in Playwright/DevTools. |
| `409` race conditions during rapid drag-and-drop | Medium | Debounce mutations, serialize in-flight `PUT` requests, and always refetch before merge/prompt. |
| Timezone day-shift bugs on `YYYY-MM-DD` tasks | Medium | Store planner dates as timezone-agnostic `YYYY-MM-DD` strings and use local calendar math consistently. |

### Rollback or Recovery

- **Code changes:** Isolated on `feature/taskry-mvp`; revertible via Git without affecting `main`.
- **Data changes:** Every `PUT /api/tasks` creates a Git commit in the private data repo, enabling instant `git revert` recovery of `data/tasks.json` if needed.

---

## 4. Verification and Acceptance Criteria

| Check | Method | Acceptance Criteria |
| --- | --- | --- |
| Type safety & lint | `pnpm typecheck` & `pnpm lint` | Zero TypeScript or ESLint errors. |
| Unit & integration tests | `pnpm test` (Tier 1) | 100% pass for Zod schemas, GitHub client/`409`, IndexedDB queue, and `id`+`updatedAt` merge logic. |
| Production build | `pnpm build` | Clean Next.js + Serwist production build. |
| E2E, offline, PWA & responsive UI | Isolated QA / Playwright (Tier 2) | CRUD, drag-and-drop, offline replay, `409` prompt, JSON import/export, light/dark themes, and zero `/api/*` SW caching verified. |

---

## 5. Completion and Handoff

- [ ] All staged exit criteria and acceptance criteria are met.
- [ ] Relevant living documentation, ADRs, and specifications are updated or linked (`PLANNING` → `CURRENT` once implemented).
- [ ] Numbered task reports record actual changes and verification results.

Next transition: Confirm Stage 1 start (and any preferred defaults for the 4 remaining Open Decisions) to begin implementation on `feature/taskry-mvp`.
