# 009 — Show Subtasks on Board, Default Blue Accent & Auto-Materialized Recurrence

Date: 2026-12-06

## Checklist

- [x] Pass `showSubtasks`, `moveCompletedSubtasksToBottom`, and `onToggleSubtask` to `WeeklyBoard` cards
- [x] Default `createTask` accent `color` to `#3b82f6` (Blue)
- [x] Implement `materializeRecurringOccurrences` and `removeRecurringOccurrences` so setting recurrence generates occurrences automatically and setting back to "Does not repeat" removes uncompleted occurrences in that series
- [x] Verify `pnpm test` (27/27), `pnpm typecheck`, `pnpm lint`, and `pnpm build`

## Change Description

Enabled inline subtask checklists on `WeeklyBoard` task cards, set new tasks' default accent color to `#3b82f6`, and added automatic 30-day recurring task materialization on save.

## Modified Files

- `src/lib/utils/recurrence.ts`, `src/hooks/use-taskry.ts`, `src/components/planner/weekly-board.tsx`, `src/components/layout/taskry-workspace.tsx`, `tests/dates-recurrence.test.ts` — edit
- `.agent-knowledge/dynamic/reports/tasks/009-subtasks-blue-recurrence.md` — add

## Review

- Result: All 3 enhancements implemented and verified.
- Verification: `pnpm test` (27/27), `pnpm typecheck` (0), `pnpm lint` (0), `pnpm build` (succeeded).
- Follow-up: Awaiting user authorization to commit, merge to `develop`, and release/push to `origin main`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Tier 1 tests (`27/27`), typecheck, lint, build | Pass |
