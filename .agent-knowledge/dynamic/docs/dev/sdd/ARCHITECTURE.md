# Architecture Plan — Taskry

> **Status:** `PLANNING` — New Project Mode. No application code exists yet; this document defines the planned architecture derived from [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md) and [PRD.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/PRD.md).
> **Purpose:** ISO/IEC/IEEE 42010-aligned Architecture Description covering identification, stakeholders & concerns, viewpoints/views, components, data flow, security, deployment, correspondence, and rationale.

## 0. Architecture Description Identification & Stakeholders (ISO/IEC/IEEE 42010)

### Identification

| Item | Value |
| --- | --- |
| System-of-Interest | Taskry (Minimalist Offline-Capable Weekly Planner PWA) |
| Version / Date | `v0.1 (Planning)` / `2026-12-06` |
| Issuing Organization / Authors | Taskry Engineering (Planning Documentation) |
| Project Type | Fullstack Serverless Web Application + PWA (Next.js App Router) |
| Git Location | Single repository (planned `src/` layout per `PR-TI.md`) |

### Stakeholders & Concerns

| Stakeholder | Role / Interest | Architectural Concerns | Addressed By View |
| --- | --- | --- | --- |
| Primary Owner (End User) | Daily planner user across devices | Privacy, zero data loss offline, conflict-safe sync, responsive UX, installability | Context/Functional, Information, Security |
| Developers | Builders & maintainers | Strict TypeScript modularity, Zod contract safety, testable sync/OCC logic, minimal dependencies | Functional, Information |
| Operator (Self-Hoster) | Vercel & GitHub repo owner | Zero database maintenance, secret isolation, predictable GitHub API usage, clean Vercel deploy | Deployment & Infrastructure, Security |
| Security Reviewer | Risk & governance | Protection of `GITHUB_TOKEN`, public `/api/tasks` exposure tradeoff, Zod/XSS hygiene, and Serwist SW cache boundaries | Security (`AUTHENTICATION.md`, `SECURITY.md`) |

### Viewpoint Catalog & View Mapping

| Viewpoint | Conventions / Models Used | Target Document / Section |
| --- | --- | --- |
| Context & Functional | System context diagram, component table, Next.js routing, sync/OCC sequence flow | `ARCHITECTURE.md` (Sections 1–4) |
| Information / Data | Versioned JSON schema, IndexedDB cache/queue stores, OCC SHA metadata | [DATABASE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md) |
| Security | Trust boundaries, password auth, session cookie lifecycle, rate limiting, SW cache rules | `ARCHITECTURE.md` (Section 5), [AUTHENTICATION.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/AUTHENTICATION.md), [AUTHORIZATION.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/AUTHORIZATION.md), [SECURITY.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/SECURITY.md) |
| Deployment & Infrastructure | Vercel + GitHub private repo topology, environment variables | `ARCHITECTURE.md` (Section 6) |

---

## 1. System Design

### Architecture Pattern

**Layered Fullstack Monolith (Next.js App Router BFF + Offline-First PWA Client)**

**Rationale:** Taskry requires a single deployable unit on Vercel with zero external database infrastructure. Next.js Route Handlers act as a thin Backend-for-Frontend (BFF) proxy that keeps `GITHUB_TOKEN` strictly server-side, while the React/PWA client manages optimistic UI state, debounced autosave, and offline queuing in IndexedDB.

### High-Level Diagram

```text
+-------------------------------------------------------------------+
| Browser / Installed PWA (Untrusted Client Boundary)               |
|  [React UI + dnd-kit] <---> [Sync Engine / Debounce]              |
|         |                          |                              |
|         v                          v                              |
|  [Service Worker]           [IndexedDB]                           |
|  (Static Shell Only)        (Cached Doc + Pending Queue + SHA)    |
+------------------------------------+------------------------------+
                                     | HTTPS (Same-Origin BFF)
                                     v
+-------------------------------------------------------------------+
| Vercel Serverless Runtime (Trusted Server Boundary)               |
|  [Next.js Route Handlers: /api/tasks]                             |
|         |                                                         |
|         +--> [Zod Schema Validator]                               |
|         +--> [GitHub Contents API Client (GITHUB_TOKEN)]          |
+------------------------------------+------------------------------+
                                     | HTTPS + PAT (Server-Side Only)
                                     v
+-------------------------------------------------------------------+
| Private GitHub Repository (Canonical Source of Truth)             |
|  data/tasks.json + Git Commit History + File SHA                  |
+-------------------------------------------------------------------+
```

---

## 2. Component Breakdown

| Component | Type | Responsibility | Target Module (Planned) |
| --- | --- | --- | --- |
| Weekly Planner & Task UI | Frontend | Mon–Sun board, drag-and-drop (`dnd-kit`), task/subtask editors, lists, filters, overview, themes | `src/components/{layout,planner,tasks,lists,settings}` |
| Sync & Offline Engine | Frontend | Debounced autosave, no-op diff detection, online/offline listeners, `409` conflict handling | `src/lib/sync/`, `src/hooks/` |
| Local Store (IndexedDB) | Frontend | Persistent offline cache of `tasks.json`, last known SHA, and pending mutation queue | `src/lib/db/indexed-db.ts` |
| Service Worker & Manifest | Frontend (PWA) | Installability, static asset/app-shell caching via `@serwist/next`; excludes `/api/*` responses | `public/`, Serwist SW |
| Tasks Route Handler | Backend (BFF) | `GET /api/tasks` (with auto-seed if missing) and `PUT /api/tasks` with Zod validation and version OCC | `src/app/api/tasks/` |
| Health Route Handler | Backend (BFF) | `GET /api/health` read-only PostgreSQL keep-alive (`SELECT version`) with optional `KEEPALIVE_SECRET` bearer guard | `src/app/api/health/` |
| PostgreSQL Storage Service | Backend (BFF) | Encapsulates `pg` pool, Aiven SSL handling, and `taskry_state` read/write/health queries via `DATABASE_URL` | `src/lib/db/postgres.ts` |
| Shared Schema Validation | Shared | Zod schemas for JSON document (`schemaVersion: 1`), tasks, lists, subtasks, import validation | `src/lib/validations/`, `src/types/` |

*(Exact package versions and role assignments live in [TECHNOLOGYSTACK.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/TECHNOLOGYSTACK.md).)*

---

## 3. Routing & Middleware Strategy

- **App Router Pages:** Main workspace (`src/app/page.tsx`) and settings/backup views.
- **API Route Prefix:** `/api/*` Next.js Route Handlers:
  - `GET /api/tasks` — fetches latest `TaskryDocument` + current `version` (`sha`) from PostgreSQL `taskry_state` (auto-seeding an empty `schemaVersion: 1` document if missing).
  - `PUT /api/tasks` — validates payload via Zod and updates `taskry_state` atomically with expected `version` (`409` on mismatch).
  - `GET /api/health` — lightweight read-only PostgreSQL check (`SELECT version`) for daily keep-alive, optionally protected by `KEEPALIVE_SECRET`.
- **Access Model:** App-level `/api/auth/*` routes are omitted by user decision (2026-12-06); deploy behind Vercel Deployment Protection if public access must be restricted.
- **CORS / Same-Origin:** Same-origin BFF architecture under Vercel; no cross-origin wildcard access required.

---

## 4. Data Flow

### Authenticated Read & Sync Write (Happy Path & `409` Conflict Path)

```text
[UI Edit] -> [Update Local State + IndexedDB Cache] -> [Debounce Timer]
                                                             |
                                             (No diff? Skip) | (Changed & Online)
                                                             v
[GitHub Repo] <--(PUT Contents + SHA)-- [PUT /api/tasks] <---'
      |                                      |
      +-- 200 OK (new SHA) ----------------->+--> [Update IndexedDB SHA + Status: "saved"]
      |
      +-- 409 Conflict (stale SHA) --------->+--> [Return 409 to Client]
                                                       |
                                                       v
                                          [Refetch GET /api/tasks (latest doc + SHA)]
                                                       |
                                                       v
                                          [Auto-Merge by id+updatedAt; Prompt User on Collision]
```

### Offline Mutation Flow

```text
[UI Edit while Offline] -> [Update IndexedDB Cache] -> [Append Pending Queue + Status: "offline"]
                                                               |
                                       (App active + online)   v
                                                      [Replay Queue via PUT /api/tasks]
```

---

## 5. Security Plan

*(Detailed controls are partitioned into [AUTHENTICATION.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/AUTHENTICATION.md), [AUTHORIZATION.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/AUTHORIZATION.md), and [SECURITY.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/SECURITY.md) without duplication.)*

| Area | Planned Strategy |
| --- | --- |
| Authentication | App-level auth omitted by user decision (2026-12-06); optional Vercel Deployment Protection at edge. |
| Authorization | Single-owner deployment; no app-level RBAC. `GITHUB_TOKEN` scoped to single repo (`Contents: Read & write`). |
| Secret Isolation | `GITHUB_TOKEN` server-only; zero `NEXT_PUBLIC_*` secrets. |
| Input Validation | Strict Zod schema validation on `PUT /api/tasks` and JSON import payloads. |
| XSS / Markdown | Safe Markdown rendering for task descriptions (sanitized/non-HTML-injecting renderer). |
| PWA Cache Safety | Service Worker caches static app shell only; privileged `/api/*` responses excluded from shared SW cache. |

---

## 6. Deployment Architecture

```text
[Developer Git Push] -> [Vercel Build & Deploy] -> [Vercel Serverless Runtime]
                                                            |
                                              (Env Vars: GITHUB_*, TASKRY_*)
                                                            |
                                                            v
                                              [Private GitHub Data Repo (main)]
```

| Environment | Runtime / Host | Data Store | Branch / Trigger |
| --- | --- | --- | --- |
| Local | `localhost` (Next.js dev server) | Dedicated dev private GitHub repo/branch | Feature branches |
| Production | Vercel (Serverless Next.js + CDN) | Private GitHub repo (`GITHUB_OWNER`/`GITHUB_REPO`, `GITHUB_BRANCH`) | `main` (or configured production branch) |

*(Staging environment and `prod/DEPLOYMENT.md` / `prod/NETWORK-TOPOLOGY.md` are not yet defined; see Open Questions.)*

---

## 7. Key Decisions (Architecture Rationale)

| # | Decision | Addressed Concerns | Affected Views | Rationale | ADR |
| --- | --- | --- | --- | --- | --- |
| 1 | Use PostgreSQL (`taskry_state` JSONB + version OCC) as canonical store | Zero Vercel rebuilds, atomic OCC, scalability | Context/Functional, Information, Deployment | Eliminates GitHub commit rebuild loops and 1 MB ceiling while preserving client sync. | [ADR-004](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-004-postgresql-jsonb-storage.md) |
| 2 | Omit app-level auth in favor of open/Vercel-protected single-owner access | Simplicity, zero auth boilerplate | Security, Functional | User decision (2026-12-06) to drop password/session auth for MVP. | [ADR-002](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-002-single-password-httponly-session.md) |
| 3 | IndexedDB local cache/queue + SHA-based optimistic concurrency control | Offline reliability, conflict safety | Functional, Information | Preserves offline edits across reloads and prevents silent remote overwrites on `409`. | [ADR-003](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-003-indexeddb-offline-queue-and-sha-occ.md) |

---

## 8. View Correspondence & Consistency Rules

| Correspondence Rule | Linked Views / Elements | Verification Method |
| --- | --- | --- |
| Every component in Functional View maps to a Vercel runtime or browser target | `Section 2 (Components)` ↔ `Section 6 (Deployment)` | Architecture inspection against `TECHNOLOGYSTACK.md` |
| Every external integration or data store has defined AuthN/AuthZ and security controls | `Section 1 & 4` ↔ `Section 5 / AUTHENTICATION.md / SECURITY.md / DATABASE.md` | Security & ADR cross-check |
| Every Stakeholder Concern maps to at least one View and verification check | `Section 0 (Stakeholders)` ↔ `Viewpoint Catalog` | Completion-criteria review |

---

## 9. Open Questions

1. **Staging vs. Production isolation:** Should a separate GitHub branch or repository be mandated for local/preview deployments on Vercel so preview deploys never mutate production `data/tasks.json`?

*(Resolved 2026-12-06: Missing `data/tasks.json` auto-seeds on first `GET /api/tasks`; 1 MB ceiling is accepted for personal scale with optional archival/Git Data API migration later; app-level auth middleware is N/A.)*
