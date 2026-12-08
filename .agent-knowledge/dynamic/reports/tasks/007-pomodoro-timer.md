# 007 — Add Customizable Pomodoro Timer

Date: 2026-12-06

## Checklist

- [x] Create `feature/pomodoro-timer` branch from `develop`
- [x] Extend `TaskrySettings` & Zod schema with `pomodoroFocusMinutes` (default `25`) and `pomodoroBreakMinutes` (default `5`)
- [x] Implement pure helpers (`src/lib/utils/pomodoro.ts`) and drift-free `usePomodoro` hook (`src/hooks/use-pomodoro.ts`)
- [x] Build `PomodoroTimer` topbar widget & popover (`src/components/pomodoro/pomodoro-timer.tsx`) and integrate into `TaskryWorkspace`
- [x] Verify `pnpm test` (26/26), `pnpm typecheck`, `pnpm lint`, `pnpm build`, and Playwright E2E

## Change Description

Added a customizable Pomodoro Timer in the fixed topbar supporting Focus (default 25 min) and Break (default 5 min) sessions with Start, Pause, Reset, phase switching, and persistent custom durations.

## Modified Files

- `src/types/taskry.ts`, `src/lib/validations/taskry.ts`, `src/components/layout/taskry-workspace.tsx` — edit
- `src/lib/utils/pomodoro.ts`, `src/hooks/use-pomodoro.ts`, `src/components/pomodoro/pomodoro-timer.tsx`, `tests/pomodoro.test.ts` — add
- `.agent-knowledge/dynamic/reports/tasks/007-pomodoro-timer.md` — add

## Review

- Result: Pomodoro Timer implemented and verified end-to-end.
- Verification: `pnpm test` (26/26), `pnpm typecheck` (0), `pnpm lint` (0), `pnpm build` (succeeded), Playwright E2E (`25:00 -> 24:59 -> Pause -> 25:00 -> 15:00 -> 03:00`, `0` console errors).
- Follow-up: Awaiting user authorization to commit on `feature/pomodoro-timer`, merge to `develop` (or `main`), and push.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Tier 1 tests (`26/26`), typecheck, lint, build | Pass |
| 2 | Playwright E2E: Start, Pause, Reset, custom Focus (15m) & Break (3m) | Pass |
