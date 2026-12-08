# 010 — Fix Recurrence Series Lifecycle & Reset Data

Date: 2026-12-08

## Checklist

- [x] Reset remote `data/tasks.json` to clean empty `schemaVersion: 1` state (`200 OK`)
- [x] Add `recurringGroupId` to `Task` & `taskSchema` (`.nullable().default(null)`)
- [x] Update `updateTask` to clean up previous series occurrences before re-materializing on any recurring rule/task change, and add `deleteRecurringSeries`
- [x] Add `Selected Weekdays`, `End Date`, and `Delete Series` controls to `TaskEditorDialog`
- [x] Verify `pnpm test` (28/28), `pnpm typecheck`, `pnpm lint`, `pnpm build`, and Playwright E2E

## Change Description

Fixed recurrence series management by introducing `recurringGroupId`, cleaning up stale series occurrences on rule switches (`Daily -> Weekly`, `Daily -> Does not repeat`, or edits), and adding `Selected Weekdays`, `End Date`, and `Delete Series` UI controls.

## Modified Files

- `src/types/taskry.ts`, `src/lib/validations/taskry.ts`, `src/lib/utils/recurrence.ts`, `src/hooks/use-taskry.ts`, `src/components/tasks/task-editor-dialog.tsx`, `src/components/layout/taskry-workspace.tsx`, `tests/dates-recurrence.test.ts` — edit
- `.agent-knowledge/dynamic/reports/tasks/010-recurrence-series-fix.md` — add

## Review

- Result: All recurrence lifecycle bugs resolved and verified.
- Verification: `pnpm test` (28/28), `pnpm typecheck` (0), `pnpm lint` (0), `pnpm build` (succeeded), Playwright E2E (`dailyBoardCount: 7`, `weeklyBoardCount: 1`, `finalRemoteTasksCount: 1`, `0` console errors).
- Follow-up: Awaiting user authorization to commit, merge to `develop`, and release/push to `origin main`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Tier 1 tests (`28/28`), typecheck, lint, build | Pass |
| 2 | Playwright E2E: `Daily` (7) → `Weekly` (1) → `Does not repeat` (1) | Pass |
