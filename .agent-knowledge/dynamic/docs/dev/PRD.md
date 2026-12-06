# Product Requirements Document — Taskry

> **Status:** `PLANNING` — New Project Mode. No application source code, package manifest, or runtime exists in the repository yet; all requirements below represent planned behavior derived from [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md) and concept/UI references.
> **Purpose:** Single source of truth for product vision, user stories, and planned features.

---

## 1. Product Vision

### Elevator Pitch

Taskry is a minimalist, privacy-focused, offline-capable weekly task management Progressive Web Application (PWA) that stores all user data in a single versioned JSON file inside a private GitHub repository rather than a conventional database.

### Problem Statement

Personal weekly planners (such as the desktop-first [WeekToDo](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/concept/weektodo-main/README.md) reference) keep data private on one device but lack cross-device access without introducing third-party cloud databases or subscription backends. Taskry aims to deliver a distraction-free, responsive weekly planning experience across desktop, tablet, and mobile while keeping canonical data ownership in a user-controlled private GitHub repository and supporting full offline editing via browser storage.

### Target Users

| Role | Description | Primary Need |
| --- | --- | --- |
| Primary Owner (Single User) | Individual user accessing a self-hosted Vercel deployment (no app-level login; optionally gated by Vercel Deployment Protection). | Fast weekly planning across devices, offline reliability, full data ownership in JSON/GitHub, and zero database ops. |

*(Multi-user accounts and team collaboration are explicitly excluded from the MVP.)*

---

## 2. User Stories / Use Cases

### Epic 1: Application Access (Retired — No App-Level Auth)

*App-level password authentication (`US-001`, `US-002` in `PR-TI.md` Section 7) was explicitly removed by user decision (2026-12-06). Taskry relies on unauthenticated app access (or external Vercel Deployment Protection) while keeping `GITHUB_TOKEN` strictly server-side.*

### Epic 2: Weekly Planner & Task Management

| ID | User Story | Priority | Acceptance Criteria |
| --- | --- | --- | --- |
| `US-003` | As a user, I want a 7-day Monday-to-Sunday weekly board with week navigation and a Today jump so that I can plan my week at a glance. | `P0` | Displays Mon–Sun columns, highlights the current day, navigates previous/next week, jumps to Today, and shows daily completed/pending counts. |
| `US-004` | As a user, I want to create, edit, duplicate, complete, reorder, and drag-and-drop tasks across days so that I can manage my schedule fluidly. | `P0` | Supports title, Markdown description, date, `startTime`/`endTime`, priority, color, list assignment, drag-and-drop ordering (`dnd-kit`), and completion toggle. |
| `US-005` | As a user, I want to break tasks into subtasks with automatic progress calculation so that I can track multi-step work. | `P1` | Users can add, edit, delete, reorder, and toggle subtasks; parent task cards display calculated subtask completion progress. |
| `US-006` | As a user, I want customizable task lists (e.g., Personal, University, Work, Projects, Learning) so that I can categorize tasks. | `P1` | Users can create, edit, delete, reorder, and assign custom colors/icons to lists. |
| `US-007` | As a user, I want recurring tasks (daily, weekly, monthly, selected weekdays, custom intervals) without duplicate occurrences. | `P1` | Recurrence engine generates/schedules occurrences according to `recurringRule` without duplicating existing instances. |
| `US-008` | As a user, I want search, filtering, and a productivity overview so that I can locate tasks and monitor weekly progress. | `P1` | Search by title; filter by date, list, priority, and status; view total, completed, pending, overdue counts, and weekly completion percentage. |

### Epic 3: Synchronization, Offline Resilience & Conflict Safety

| ID | User Story | Priority | Acceptance Criteria |
| --- | --- | --- | --- |
| `US-009` | As a user, I want changes autosaved with debouncing and clear sync status so that I do not lose work or flood GitHub with commits. | `P0` | Rapid edits are debounced; identical payloads skip commits; UI clearly displays `saving`, `saved`, `offline`, and `error` states. |
| `US-010` | As a user, I want to view, create, and edit tasks while offline using IndexedDB so that connectivity drops never block planning. | `P0` | IndexedDB caches the latest document and queues pending mutations; queued edits persist across reloads and sync when connectivity returns. |
| `US-011` | As a user, I want SHA-based optimistic concurrency control so that concurrent edits from another device never silently overwrite newer data. | `P0` | `PUT /api/tasks` verifies GitHub file SHA; HTTP `409` triggers refetch of the latest remote document, auto-merges non-conflicting tasks by `id` + `updatedAt`, and prompts **"Keep Local / Use Remote"** on same-task collisions—never blind retry with a stale SHA. |

### Epic 4: PWA, Responsive UI & Portable Backup

| ID | User Story | Priority | Acceptance Criteria |
| --- | --- | --- | --- |
| `US-012` | As a user, I want to install Taskry as a PWA and use it across desktop, tablet, and mobile with light/dark themes. | `P1` | Valid Web App Manifest (`standalone` display), app icons, Service Worker caching static shell only (never privileged API responses), and responsive layouts without horizontal viewport overflow. |
| `US-013` | As a user, I want to export and import my complete data as versioned JSON so that I have independent backups. | `P1` | Export downloads full JSON with `schemaVersion` and `metadata`; Import validates via Zod, checks schema compatibility, requires explicit confirmation before merge/replace, and persists to GitHub. |

---

## 3. Feature List

### MVP (Minimum Viable Product)

| # | Feature | Description | Epic |
| --- | --- | --- | --- |
| 1 | *(Retired)* App-Level Auth | Removed by user decision (2026-12-06); no login/session gate in MVP. | Epic 1 |
| 2 | GitHub Contents API Storage | Read/write single versioned `tasks.json` in private GitHub repo via protected Next.js Route Handlers. | Epic 3 |
| 3 | Debounced Autosave & SHA OCC | Debounced sync, no-op commit avoidance, SHA conflict detection (`409`), safe reconciliation/notification. | Epic 3 |
| 4 | IndexedDB Offline Cache & Queue | Local read cache and pending-operation queue with sync-status indicator. | Epic 3 |
| 5 | 7-Day Weekly Planner | Mon–Sun board, week navigation, Today jump, day counts, drag-and-drop between/within days. | Epic 2 |
| 6 | Task CRUD & Subtasks | Full task fields (Markdown, times, priority, color, due date) and subtasks with auto progress. | Epic 2 |
| 7 | Custom Lists & Recurring Tasks | Customizable lists and recurring rules (daily, weekly, monthly, weekdays, custom intervals). | Epic 2 |
| 8 | Search, Filters & Overview | Title search, multi-criteria filtering, and weekly completion metrics. | Epic 2 |
| 9 | Responsive UI & Themes | Persistent desktop sidebar, tablet collapsible sidebar, mobile compact view, light/dark themes. | Epic 4 |
| 10 | Installable PWA | Web App Manifest, icons, offline app-shell Service Worker, safe cache boundaries. | Epic 4 |
| 11 | JSON Export & Import | Manual versioned JSON backup export and Zod-validated import with confirmation. | Epic 4 |

### Post-MVP / Future

| # | Feature | Description | Priority |
| --- | --- | --- | --- |
| 1 | Multi-user Accounts / Workspaces | Multiple users, per-user repositories, or shared workspaces (explicitly deferred from MVP). | Low |
| 2 | Browser Push Notifications / Reminders | Native desktop/mobile reminders (present in WeekToDo reference, not specified in Taskry MVP). | Low |
| 3 | Multi-language (i18n) | Localization support (present in WeekToDo reference, not specified in Taskry MVP). | Low |

---

## 4. Constraints & Assumptions

### Constraints

- **No conventional database:** Must not introduce PostgreSQL, MySQL, MongoDB, Redis, Prisma, or similar database infrastructure.
- **Stateless Vercel runtime:** Must not persist application data to the Vercel serverless filesystem.
- **Secret isolation:** `GITHUB_TOKEN` must remain strictly server-side (never exposed via `NEXT_PUBLIC_*`).
- **No app-level auth:** App-level password/session authentication is omitted by user decision; public exposure of `/api/tasks` must be mitigated externally (e.g., Vercel Deployment Protection) if the deployment URL is not kept private.
- **Browser compatibility:** Must not assume Background Sync API is supported in every browser; sync must trigger reliably when the app becomes active and online.
- **Single-file storage:** Canonical state lives in one JSON file (`GITHUB_DATA_FILE`, default `data/tasks.json`) on `GITHUB_BRANCH` (default `main`).

### Assumptions

- Taskry is operated by a single user per deployment, with a pre-provisioned private GitHub repository and fine-grained/classic PAT (`GITHUB_TOKEN`).
- Task dataset size remains well within GitHub Contents API limits (see Open Questions below).
- Reference projects in [`.reference/concept/weektodo-main`](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/concept/weektodo-main) and [`.reference/ui/orbit-template`](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/ui/orbit-template) serve as conceptual/UI inspiration only, not direct codebases to copy verbatim.

---

## 5. Success Metrics

*(Targets below are planned verification criteria derived from [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md#L517-L534); quantitative latency/SLOs are not yet defined.)*

| Metric | Target | Measurement Method |
| --- | --- | --- |
| Cross-device persistence | 100% of synced mutations visible across authenticated devices after refresh | Manual / E2E verification against GitHub JSON |
| Offline retention | 0 lost local edits during offline sessions and browser reloads | Offline simulation test (IndexedDB queue replay) |
| Conflict safety | 0 silent overwrites on HTTP `409` SHA mismatch | Automated concurrency conflict test |
| Production deployment | Clean build and runtime on Vercel with zero leaked secrets | Vercel deployment check + env/network inspection |

---

## 6. Out of Scope

**The following will not be built in this version:**

- App-level login, password gates, multi-user registration, RBAC, or per-user OAuth flows.
- Conventional relational/NoSQL databases or server-side caching infrastructure (e.g., Redis).
- Direct browser-to-GitHub API calls using privileged tokens.
- Real-time collaborative CRDT/WebSocket syncing.

---

## 7. Open Questions

1. **Recurring task materialization model:** Are recurring task instances generated dynamically in the UI from `recurringRule`, or materialized as concrete task objects in `tasks[]` upon completion/viewing?

*(Resolved 2026-12-06: `409` conflict uses refetch + auto-merge by `id` + `updatedAt` with "Keep Local / Use Remote" prompt on same-task collision; missing `data/tasks.json` auto-seeds `schemaVersion: 1` on first `GET /api/tasks`; app-level auth removed.)*
