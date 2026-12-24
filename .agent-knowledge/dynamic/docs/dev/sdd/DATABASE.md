# Database Plan — Taskry

> **Status:** `IMPLEMENTED` — Updated 2026-12-25 from `src/lib/db/postgres.ts`, `src/lib/db/canvas.ts`, and `src/lib/validations/*.ts`.
> **Purpose:** Storage topology, PostgreSQL tables, document schema, TLS verification, concurrency control, and offline IndexedDB cache.

## 1. Storage Topology

Taskry persists canonical state in **PostgreSQL** (`DATABASE_URL`, `pg.Pool` with `max: 5`) per [ADR-004](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-004-postgresql-jsonb-storage.md), paired with browser **IndexedDB** for offline resilience:

| Store | Engine / Medium | Table / Identifier | Purpose |
| --- | --- | --- | --- |
| Canonical Workspace State | PostgreSQL (`pg`) | `taskry_state` (`id = 'default'`, `version`, `document JSONB`, `updated_at`) | Tasks, lists, notes, settings, and quiz sessions with atomic `version` OCC (`409` on mismatch). |
| Excalidraw Canvases | PostgreSQL (`pg`) | `taskry_canvases` (`id`, `title`, `scene JSONB`, `created_at`, `updated_at`) | Separate canvas storage with 5 MB scene size guard (`413` on overflow, `409` on duplicate ID). |
| Daily Keep-Alive | GitHub Actions + `GET /api/health` | `SELECT version FROM taskry_state WHERE id = 'default'` | Daily read-only ping with `0–30m` jitter to keep managed PostgreSQL active without bumping `version`. |
| Local Offline Store | Browser IndexedDB | Client browser origin | Offline read cache, last-known remote `sha`/`version`, and pending changes queue. |

### TLS Connection Policy

- Non-local connections enforce `ssl: { rejectUnauthorized: true }` by default.
- Set `DATABASE_SSL_CA` (PEM string) only if the database host uses a private or self-signed CA.
- Connections to `localhost` / `127.0.0.1` or containing `sslmode=disable` skip TLS.

---

## 2. PostgreSQL Tables (Auto-Initialized)

Both tables are created lazily via `CREATE TABLE IF NOT EXISTS`:

```sql
CREATE TABLE IF NOT EXISTS taskry_state (
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL DEFAULT 1,
  document JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS taskry_canvases (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  scene JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 3. Root JSON Document (`schemaVersion: 1`)

Validated on read, `PUT /api/tasks`, and `/api/v1/*` mutations with Zod (`src/lib/validations/taskry.ts`):

- `schemaVersion`: literal `1`
- `metadata`: `{ createdAt, updatedAt }` (ISO timestamps)
- `settings`: `theme`, `weekStartsOn`, `timeFormat`, `showCalendar`, `showCustomLists`, `autoMoveOldTasks`, `moveCompletedToBottom`, `moveCompletedSubtasksToBottom`, `calendarColumns`, `customListColumns`, `pomodoroFocusMinutes`, `pomodoroBreakMinutes`, `pomodoroPlayMusic`
- `lists`: `TaskList[]`
- `tasks`: `Task[]` (includes embedded `subtasks[]`, `recurringRule`, `recurringGroupId`, `autoMoveToToday`, `startDate`, `endDate`, `link`, `activityLog`)
- `notes`: `Note[]` (supports `folder`, `pinned`, `color`, Markdown `content`)
- `quizSessions`: `QuizSession[]` (decision quiz progress & answer snapshots)

### Canvas Scene Payload (`src/lib/validations/canvas.ts`)

- `elements`: `unknown[]`
- `appState`: `Record<string, unknown>`
- `files`: `Record<string, unknown>`
- Hard size limit: `MAX_CANVAS_SCENE_BYTES = 5 * 1024 * 1024` (5 MB).

---

## 4. Concurrency, Size Limits & Seed Data

- **Optimistic Concurrency Control (OCC):** `writeTaskryDocument()` updates `WHERE id = 'default' AND version = $3` and increments `version = version + 1`. Mismatches throw `DatabaseConflictError` (`409`). REST `/api/v1/*` endpoints retry up to 3 times via `mutateTaskryDocument()`.
- **Payload Caps:** `PUT /api/tasks` rejects bodies over **5 MB** (`413`). Canvas create/update rejects serialized scenes over **5 MB** (`413`).
- **Auto-Seeding:** On first `GET /api/tasks` when `taskry_state` has no row for `id = 'default'`, the server inserts a valid empty `schemaVersion: 1` document (`ON CONFLICT (id) DO NOTHING`).
