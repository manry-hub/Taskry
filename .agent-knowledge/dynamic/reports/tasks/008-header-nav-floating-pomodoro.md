# 008 — Header Navigation, Sidebar Removal & Floating Pomodoro Popup

Date: 2026-12-06

## Checklist

- [x] Remove `Saved`/sync badge and light/dark toggle from topbar
- [x] Move week navigation (`<`, `Today`, `>`, date range) onto the same row as the search bar and filters
- [x] Convert `PomodoroTimer` into a bottom-right floating popup with upward-opening config popover
- [x] Remove `Today` view and remove sidebar completely, moving `My Week`, `Notes`, and `Settings` into the fixed header
- [x] Verify `pnpm test` (26/26), `pnpm typecheck`, `pnpm lint`, `pnpm build`, and Playwright browser layout checks

## Change Description

Simplified `TaskryWorkspace` by removing the sidebar and `Today` view, moving navigation (`My Week`, `Notes`, `Settings`) to the topbar, removing topbar sync/theme badges, aligning week navigation with the search/filter bar, and anchoring `PomodoroTimer` as a floating bottom-right widget.

## Modified Files

- `src/hooks/use-taskry.ts` — edit (`WorkspaceView`)
- `src/components/layout/taskry-workspace.tsx` — edit (header nav, aligned week/search bar, removed sidebar/Today/badges)
- `src/components/pomodoro/pomodoro-timer.tsx` — edit (bottom-right floating popup, upward config popover)
- `.agent-knowledge/dynamic/reports/tasks/008-header-nav-floating-pomodoro.md` — add

## Review

- Result: All layout and Pomodoro placement revisions verified.
- Verification: `pnpm test` (26/26), `pnpm typecheck` (0), `pnpm lint` (0), `pnpm build` (succeeded), Playwright layout check (`sidebarCount: 0`, `weekAlignedWithSearch: true`, `isBottomRight: true`, `opensUpward: true`, `0` console errors).
- Follow-up: Awaiting user authorization to commit on `feature/pomodoro-timer`, merge to `develop`, and release/push to `origin main`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Tier 1 tests (`26/26`), typecheck, lint, build | Pass |
| 2 | Playwright layout verification: header nav, no sidebar/Today/badges, aligned week/search, floating bottom-right Pomodoro | Pass |
