# 016 — Fix `startDate`, `date`, and `autoMoveToToday` Logic

Date: 2026-12-24

## Checklist

- [x] Add optional, backward-compatible `Task.startDate` to types and Zod schema
- [x] Anchor `startDate` during `rollOverOldTasks` so auto-move only advances board `date`
- [x] Update `applyCreateTask`, `applyUpdateTask`, `applyDuplicateTask`, `applyMoveTaskToDateAndOrder`, and recurrence generators to maintain separate `startDate` and board `date`
- [x] Log `startDate` edits distinctly from `date` moves in `task-activity.ts`
- [x] Bind `TaskEditorDialog` `#task-start-date` and `TaskCard` range badge to `task.startDate ?? task.date`
- [x] Show read-only `Currently on board: <date>` hint in `TaskEditorDialog` when board `date` differs from `startDate`
- [x] Add unit tests in `tests/start-date-auto-move.test.ts`

## Change Description

Previously, `task.date` was overloaded as both the task's active column on `WeeklyBoard` and its `Start Date` in `TaskEditorDialog` / `TaskCard`. Whenever `autoMoveToToday` or `endDate` rollover moved a task forward, `task.date` was overwritten and the `Start Date` shifted along with it.

This fix introduces an optional `startDate?: string | null` field (falling back to `task.date` for legacy tasks). Auto-move (`rollOverOldTasks` and `applyUpdateTask`) and manual drag-and-drop (`applyMoveTaskToDateAndOrder`) now keep `startDate` anchored to the original start date, while `date` tracks the task's current column on the board. `TaskCard` continues displaying the full original date range (`startDate – endDate`), and `TaskEditorDialog` shows the anchored `Start Date` along with a subtle `Currently on board` note when it differs from `date`.

## Modified Files

- `src/types/taskry.ts` — add optional `startDate` field and JSDoc clarification on `Task`
- `src/lib/validations/taskry.ts` — add optional `startDate` validation to `taskSchema`
- `src/lib/utils/settings-effects.ts` — anchor `startDate` in `rollOverOldTasks`
- `src/lib/utils/document-mutations.ts` — separate `startDate` and `date` across create, update, duplicate, and move mutations
- `src/lib/utils/recurrence.ts` — initialize `startDate` to `nextDate` on materialized and next recurring occurrences
- `src/lib/utils/task-activity.ts` — log explicit `startDate` changes separately from `date` moves
- `src/components/tasks/task-editor-dialog.tsx` — bind `#task-start-date` to `startDate ?? date`, send `startDate` on save, and display `Currently on board` helper text when rolled
- `src/components/tasks/task-card.tsx` — format range label from `task.startDate ?? task.date` and `task.endDate`
- `tests/start-date-auto-move.test.ts` — add 5 tests verifying anchored `startDate`, rollover, explicit edits, and drag-and-drop

## Review

- Result: Implemented on branch `feature/fix-start-date-auto-move` (branched from `develop`).
- Verification: `pnpm test` (18 files, 76 tests passed), `pnpm typecheck` passed, `pnpm lint` passed, `pnpm build` verified in session.
- Follow-up: Manual UI check recommended before merging.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Live browser check for Start Date input, `Currently on board` hint, and TaskCard range badge | Not tested (no live browser run in this session; covered by unit tests, typecheck, lint, and build) |
