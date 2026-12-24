# 015 — Task Activity Log

Date: 2026-12-24

## Checklist

- [x] Add optional `TaskActivityAction` and `TaskActivityEntry` types and Zod schema validation
- [x] Create pure activity log helper utility with 50-entry cap and legacy fallback
- [x] Record activity entries across task create, update, duplicate, complete/reopen, subtask toggle, date move, auto-move rollover, and recurring instance creation
- [x] Add `TaskActivityLog` UI component below `Delete Task | Cancel | Save Changes` in `TaskEditorDialog` (both desktop sidebar and mobile dialog)
- [x] Add unit tests in `tests/task-activity.test.ts`

## Change Description

Added a per-task **Activity Log** stored directly on each `Task` as an optional `activityLog?: TaskActivityEntry[]` array (capped at 50 newest-first entries) inside `TaskryDocument` JSONB. This keeps storage offline-compatible (IndexedDB), automatically synchronized with PostgreSQL, included in JSON export/import, and backward-compatible with legacy tasks (which fall back to derived `createdAt`/`updatedAt` entries).

The `TaskActivityLog` section is rendered directly below the `Delete Task | Cancel | Save Changes` footer row inside `TaskEditorDialogInner`, making it available on both desktop push sidebar and mobile modal dialog views. It shows the 5 newest entries by default with a `Show all (N)` / `Show less` toggle button (`type="button"` to avoid submitting the form).

## Modified Files

- `src/types/taskry.ts` — add `TaskActivityAction`, `TaskActivityEntry`, and optional `Task.activityLog`
- `src/lib/validations/taskry.ts` — add `taskActivityActionSchema`, `taskActivityEntrySchema`, and optional `activityLog` on `taskSchema`
- `src/lib/utils/task-activity.ts` — add activity entry creation, capping, diff builder, legacy fallback, and timestamp formatter
- `src/lib/utils/document-mutations.ts` — record activity on create, update, duplicate, complete/reopen, subtask toggle, and date move
- `src/lib/utils/settings-effects.ts` — record `auto_moved` entry on `rollOverOldTasks`
- `src/lib/utils/recurrence.ts` — start fresh `created` activity log on materialized and next recurring task occurrences
- `src/components/tasks/task-activity-log.tsx` — add read-only timeline UI component
- `src/components/tasks/task-editor-dialog.tsx` — mount `TaskActivityLog` below the form action buttons
- `tests/task-activity.test.ts` — add unit tests for activity logging, capping, recurrence/duplication isolation, rollover, and legacy fallback

## Review

- Result: Implemented on branch `feature/task-activity-log` (branched from `develop`).
- Verification: `pnpm test` (17 files, 71 tests passed), `pnpm typecheck` passed, `pnpm lint` and `pnpm build` verified in session (see final report).
- Follow-up: Manual UI check in desktop sidebar and mobile dialog recommended before merging.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Desktop sidebar & mobile dialog live rendering / scroll / Show all toggle | Not tested (no live browser run in this session; unit tests, typecheck, lint, and build cover logic and compilation) |
