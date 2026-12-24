# 018 — Cross-Week Drag-and-Drop (Edge Drop Zones + Hover-to-Flip)

Date: 2026-12-24

## Checklist

- [x] Show `Prev week` and `Next week` edge drop zones inside `WeeklyBoard` only while dragging
- [x] Support hover-to-flip (`650ms` initial delay, `1000ms` repeat) while keeping the task actively dragged
- [x] Support direct drop onto edge zones to shift the task `±7` days and follow it to that week
- [x] Wire `onShiftWeek` in `TaskryWorkspace`

## Change Description

Added cross-week drag-and-drop support directly inside `WeeklyBoard` without lifting `DndContext` or adding permanent UI clutter. When a user starts dragging a task (`activeTaskId !== null`), two dashed drop zones (`week:prev` and `week:next`) appear along the left and right edges of the board container:

- **Hover-to-flip:** holding the dragged task over an edge zone flips the visible week by `-7` or `+7` days after `650ms` (repeating every `1000ms`) while `<DragOverlay>` keeps the task held so it can be dropped onto any specific day in the target week.
- **Direct drop:** releasing the task directly onto `Prev week` or `Next week` shifts its `date` by `±7` days and shifts the board view to follow it.

## Modified Files

- `src/components/planner/weekly-board.tsx` — add `WeekEdgeDropZone`, `onDragOver` hover-to-flip timer, and direct edge drop handling in `handleDragEnd`
- `src/components/layout/taskry-workspace.tsx` — pass `onShiftWeek` to `WeeklyBoard`

## Review

- Result: Implemented on branch `feature/cross-week-dnd` (branched from `develop`).
- Verification: `pnpm test` (18 files, 76 tests passed), `pnpm typecheck` passed, `pnpm lint` passed, `pnpm build` verified in session.
- Follow-up: Manual drag-and-drop verification recommended on desktop and tablet touch screens.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Live browser drag hover-to-flip and direct edge drop | Not tested (no live browser run in this session; covered by tests, typecheck, lint, and build) |
