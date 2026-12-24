# 017 — Restore Desktop Sidebar and Move Pomodoro Timer to Top-Right Header

Date: 2026-12-24

## Checklist

- [x] Restore collapsible desktop sidebar (`My Week`, `Notes`, `Quiz`, and pinned `Settings`)
- [x] Move `PomodoroTimer` from bottom-right floating corner into the top-right header
- [x] Flip Pomodoro settings popover to open downwards (`top-full right-0 mt-2`)
- [x] Keep mobile hamburger drawer navigation working unchanged

## Change Description

Restored the collapsible desktop sidebar in `TaskryWorkspace` (`w-56` expanded, `w-14` collapsed with `PanelLeftClose` / `PanelLeftOpen` toggle) showing primary navigation (`My Week`, `Notes`, `Quiz`) and `Settings` pinned at the bottom. Moved `PomodoroTimer` into the top-right corner of the sticky header so it stays accessible across all views without covering task cards or the right-hand task editor sidebar, and flipped its settings popover to open downward.

## Modified Files

- `src/components/layout/taskry-workspace.tsx` — restore collapsible desktop sidebar, show active view label in header, and render `PomodoroTimer` in header top-right
- `src/components/pomodoro/pomodoro-timer.tsx` — switch from fixed bottom-right positioning to inline header layout and open settings popover downward

## Review

- Result: Implemented on branch `feature/desktop-sidebar-header-pomodoro` (branched from `develop`).
- Verification: `pnpm test` (18 files, 76 tests passed), `pnpm typecheck` passed, `pnpm lint` passed, `pnpm build` verified in session.
- Follow-up: Visual browser check recommended for expanded/collapsed sidebar and downward Pomodoro popover.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Live browser check for desktop sidebar collapse/expand and top-right Pomodoro popover | Not tested (no live browser run in this session; covered by tests, typecheck, lint, and build) |
