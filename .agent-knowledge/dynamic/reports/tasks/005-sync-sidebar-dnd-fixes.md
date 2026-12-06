# 005 — Fix Sync Race Condition, Simplify Sidebar, and Enable Full-Card Drag & Drop

Date: 2026-12-06

## Checklist

- [x] Fix in-flight `PUT /api/tasks` race condition in `useTaskry` so edits/deletes made during sync never revert
- [x] Remove `Upcoming`, `All Tasks`, and `Completed` from sidebar navigation
- [x] Move `dnd-kit` drag listeners/attributes to the entire `TaskCard` surface (+ `TouchSensor` in `WeeklyBoard`)
- [x] Verify `pnpm test` (19/19), `pnpm typecheck`, `pnpm lint`, `pnpm build`, and Playwright E2E checks

## Change Description

1. **Sync Race Fix (`src/hooks/use-taskry.ts`):** Converted `runSync` into a serialized `while (true)` sync loop that snapshots `docToSync` before `PUT /api/tasks`, checks `haveDocumentsEqualContent(latestDocRef.current, docToSync)` when the response returns, never overwrites newer local edits with a stale response, and immediately runs a follow-up sync if edits occurred while a request was in flight. Also guarded `loadInitialTaskryState` with `hasUserMutatedRef`.
2. **Sidebar Cleanup (`src/components/layout/taskry-workspace.tsx`, `src/hooks/use-taskry.ts`):** Removed `Upcoming`, `All Tasks`, and `Completed` views/links.
4. **Lists Feature Removal (`taskry-workspace.tsx`, `settings-view.tsx`, `task-card.tsx`, `task-editor-dialog.tsx`, `weekly-board.tsx`, `task-list-view.tsx`):** Removed Custom Lists UI from sidebar, filter bar, task editor, task cards, and Settings (`Custom List` toggle / `Custom list columns` slider), and deleted obsolete `src/components/lists/list-manager-dialog.tsx` while keeping `lists`/`listId` schema defaults for backward compatibility.

## Modified Files

- `src/hooks/use-taskry.ts` — edit
- `src/components/layout/taskry-workspace.tsx` — edit
- `src/components/tasks/task-card.tsx` — edit
- `src/components/lists/list-manager-dialog.tsx` — delete
- `src/components/settings/settings-view.tsx`, `src/components/tasks/task-editor-dialog.tsx`, `src/components/tasks/task-list-view.tsx` — edit
- `.agent-knowledge/dynamic/reports/tasks/005-sync-sidebar-dnd-fixes.md` — add

## Review

- Result: All 3 revisions verified with automated tests and Playwright browser E2E.
- Verification: `pnpm test` (19/19), `pnpm typecheck` (0), `pnpm lint` (0), `pnpm build` (succeeded), Playwright E2E (`sidebar` cleanup, `bothPresentAfterSync: true` during 500ms in-flight `PUT`, `movedToSecondCol: true` via full-card drag).
- Follow-up: Awaiting user authorization to commit on `feature/sync-sidebar-dnd-fixes`, merge to `develop`, and push `origin/develop`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Tier 1 tests (`19/19`), typecheck, lint, build | Pass |
| 2 | Playwright E2E: sidebar cleanup, in-flight mutation preservation, full-card drag-and-drop | Pass |
