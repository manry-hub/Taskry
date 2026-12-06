# 004 — Optimize Settings (4 Sections: General, Behavior, Display, Data)

Date: 2026-12-06

## Checklist

- [x] Create `feature/settings-optimization` branch from `main`
- [x] Extend `TaskrySettings` & `taskrySettingsSchema` with backward-compatible `.default(...)` fields and client hydration
- [x] Implement `rollOverOldTasks`, `sortTasksWithCompletedLast`, `sortSubtasksWithCompletedLast`, and `formatTaskTime`
- [x] Build accessible `Switch` and `Slider` primitives and 4-section `SettingsView`
- [x] Wire all 13 settings controls into `TaskryWorkspace`, `WeeklyBoard`, `TaskListView`, `TaskCard`, and `TaskEditorDialog`
- [x] Verify `pnpm test` (19/19), `pnpm typecheck`, `pnpm lint`, `pnpm build`, and Playwright UI checks

## Change Description

Expanded Taskry's Settings into 4 sections (**General**, **Behavior**, **Display**, **Data**) with toggle switches, sliders, time-format dropdown, and Export/Import/Clear Data controls. Hydrated legacy `schemaVersion: 1` documents with safe defaults on load in `src/lib/sync/engine.ts`.

## Modified Files

- `src/types/taskry.ts`, `src/lib/validations/taskry.ts`, `src/lib/utils/settings-effects.ts` — edit/add
- `src/lib/sync/engine.ts`, `src/hooks/use-taskry.ts` — edit
- `src/components/ui/{switch.tsx,slider.tsx}` — add
- `src/components/settings/settings-view.tsx`, `src/components/layout/taskry-workspace.tsx`, `src/components/planner/weekly-board.tsx`, `src/components/tasks/{task-card.tsx,task-editor-dialog.tsx,task-list-view.tsx}` — edit
- `tests/settings-behavior.test.ts` — add

## Review

- Result: All 4 Settings sections implemented and wired end-to-end.
- Verification: `pnpm test` (19/19 passed), `pnpm typecheck` (0 errors), `pnpm lint` (0 errors), `pnpm build` (succeeded), Playwright Settings check (`myWeekHidden: true`, `listsHidden: true`, `isDark: true`, `confirmVisible: true`, `0` console errors).
- Follow-up: Awaiting user authorization to commit on `feature/settings-optimization`, merge to `main`, and push to `origin main`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Tier 1 unit/integration tests (`19/19`), typecheck, lint, and production build | Pass |
| 2 | Playwright browser verification of 4-section Settings toggles, theme, and Clear Data confirmation | Pass |
