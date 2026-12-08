# Database Plan — Taskry

> **Status:** `PLANNING` — New Project Mode. Derived from [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md#L43-L150) and [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md#L218-L233).
> **Purpose:** Data persistence blueprint covering storage topology, versioned JSON document schema, IndexedDB offline stores, relationships, and schema migration strategy.

## 1. Storage Topology

Taskry persists canonical state in **PostgreSQL** (`DATABASE_URL`, `taskry_state` table) per [ADR-004](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-004-postgresql-jsonb-storage.md), paired with browser **IndexedDB** for offline resilience:

| Store | Engine / Medium | Location / Identifier | Purpose |
| --- | --- | --- | --- |
| Canonical Store | PostgreSQL (`pg`) | `taskry_state` (`id = 'default'`, `version`, `document JSONB`, `updated_at`) | Single source of truth, atomic `version` optimistic concurrency (`409` on mismatch), zero Vercel rebuilds. |
| Daily Keep-Alive | GitHub Actions + `GET /api/health` | `SELECT version FROM taskry_state WHERE id = 'default'` | Once-daily read-only query with `0–30m` randomized jitter to keep Aiven PostgreSQL active without bumping `version`. |
| Local Offline Store | Browser IndexedDB | Client browser origin | Offline read cache of latest JSON document, last-known remote `version` (`sha`), and pending-operation queue. |

---

## 2. Document & Entity Schemas

### Root JSON Document (`schemaVersion: 1`)

Validated on both `PUT /api/tasks` and manual JSON import using Zod:

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `schemaVersion` | `number` | Literal/integer `1`, required | Drives forward-compatible import & migration checks. |
| `metadata.createdAt` | `string` | ISO 8601 timestamp, required | Document creation timestamp. |
| `metadata.updatedAt` | `string` | ISO 8601 timestamp, required | Updated on document mutation. |
| `settings.theme` | `string` | `"system" \| "light" \| "dark"` (planned) | UI theme preference. |
| `settings.weekStartsOn` | `number` | `0..6` (default `1` = Monday) | Aligns with Monday–Sunday weekly planner. |
| `settings.timeFormat` | `string` | `"12h" \| "24h"` (default `"24h"`) | Display format for `startTime` / `endTime`. |
| `lists` | `TaskList[]` | Array, required | Custom list definitions. |
| `tasks` | `Task[]` | Array, required | All tasks and embedded subtasks. |

### `Task` Object (within `tasks[]`)

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `string` | Stable unique ID (e.g., UUID/nanoid), required | Primary identifier across UI, sync, and drag-and-drop. |
| `title` | `string` | Non-empty string, required | Task display title. |
| `description` | `string` | Optional/nullable | Markdown-formatted notes. |
| `date` | `string \| null` | ISO date string (`YYYY-MM-DD`) or nullable | Scheduled day in weekly planner (timezone-safe handling). |
| `startTime` | `string \| null` | Time string (e.g., `HH:mm`), optional | Scheduled start time. |
| `endTime` | `string \| null` | Time string (e.g., `HH:mm`), optional | Scheduled end time. |
| `priority` | `string \| enum` | Planned enum (e.g., low/medium/high/none) | Exact enum values to be finalized in Zod schema. |
| `color` | `string \| null` | Hex or token string, optional | Custom task accent color. |
| `completed` | `boolean` | Required, default `false` | Completion state. |
| `listId` | `string \| null` | References `TaskList.id`, optional | List assignment. |
| `subtasks` | `Subtask[]` | Embedded array, default `[]` | Nested subtasks for automatic progress calculation. |
| `recurringRule` | `object \| null` | Optional structured recurrence rule | Supports daily, weekly, monthly, selected weekdays, custom intervals. |
| `position` | `number` | Integer/float ordering key, required | Drag-and-drop ordering within a day or list. |
| `createdAt` | `string` | ISO 8601 timestamp, required | Creation timestamp. |
| `updatedAt` | `string` | ISO 8601 timestamp, required | Last modification timestamp. |

### `TaskList` Object (within `lists[]`)

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `string` | Stable unique ID, required | Referenced by `Task.listId`. |
| `name` | `string` | Non-empty string, required | E.g., Personal, University, Work, Projects, Learning. |
| `color` | `string` | Color token/hex, required/optional | Visual indicator on task cards. |
| `icon` | `string \| null` | Lucide icon name, optional | Sidebar/list icon. |
| `position` | `number` | Ordering key, required | Sidebar list ordering. |
| `createdAt` | `string` | ISO 8601 timestamp, required | Creation timestamp. |
| `updatedAt` | `string` | ISO 8601 timestamp, required | Last modification timestamp. |

### `Subtask` Object (embedded in `Task.subtasks[]`)

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `string` | Stable unique ID, required | Subtask identifier. |
| `title` | `string` | Non-empty string, required | Subtask label. |
| `completed` | `boolean` | Required, default `false` | Subtask completion state. |
| `position` | `number` | Ordering key, required | Display order within parent task. |
| `createdAt` | `string` | ISO 8601 timestamp, required | Creation timestamp. |
| `updatedAt` | `string` | ISO 8601 timestamp, required | Last modification timestamp. |

---

## 3. Relationships Summary

| Parent | Relation | Child | Reference Mechanism |
| --- | --- | --- | --- |
| `TaskList` | `1:N` (optional) | `Task` | `Task.listId` → `TaskList.id` (application-enforced; deleting a list must clear or reassign `listId`). |
| `Task` | `1:N` (embedded) | `Subtask` | Embedded array `Task.subtasks[]`. |

---

## 4. Indexing & Query Strategy

**SQL indexes (`BTREE`, `UNIQUE`, `FULLTEXT`) are NOT APPLICABLE.** Because the entire active dataset is loaded as a single JSON document into client memory and IndexedDB:
- Filtering by `date`, `listId`, `priority`, `completed`, and title search are performed in-memory on the client.
- IndexedDB object stores key the cached document and pending operations by deterministic keys (e.g., `"current_document"`, `"sync_meta"`, and auto-incremented/timestamped queue entries).

---

## 5. Schema Versioning & Migration Plan

**SQL migrations are NOT APPLICABLE.** Instead, schema evolution uses `schemaVersion`:
1. Every document carries `"schemaVersion": 1`.
2. Zod validators check `schemaVersion` before saving (`PUT /api/tasks`) or importing.
3. Future schema changes increment `schemaVersion` and provide pure TypeScript migration functions (`migrateV1ToV2(doc)`) executed before validation on read/import.

---

## 6. Seed Data

If `GITHUB_DATA_FILE` (`data/tasks.json`) does not exist in the target GitHub repository on first `GET /api/tasks`, the server auto-seeds a minimal valid document:
- `schemaVersion: 1`, current `metadata.createdAt` / `updatedAt`, default `settings` (`theme: "system"`, `weekStartsOn: 1`, `timeFormat: "24h"`), `lists: []`, and `tasks: []` (or starter lists if desired).

---

## 7. Open Questions

1. **Exact `priority` and `recurringRule` schemas:** `PR-TI.md` names `priority` and `recurringRule` without specifying exact enum values or recurrence JSON fields (e.g., `frequency`, `interval`, `daysOfWeek`, `endDate`). These must be finalized in `src/lib/validations/` before implementation.
2. **List deletion behavior:** When a `TaskList` is deleted, should tasks referencing its `listId` have `listId` set to `null` (unassigned) or be deleted with confirmation?
