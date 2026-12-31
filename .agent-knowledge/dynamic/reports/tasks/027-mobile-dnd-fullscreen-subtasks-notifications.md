# 027 — Mobile DnD Fix, Fullscreen Canvas, Subtask Edit/Reorder, and Notifications

Date: 2026-12-31

## Checklist

- [x] Fix mobile drag-and-drop sideways overlay occlusion on the weekly board
- [x] Add fullscreen toggle mode to Excalidraw canvas editor
- [x] Add inline editing and drag-and-drop reordering for subtasks
- [x] Add deadline approaching and overdue notifications
- [x] Add daily 07:00 AM summary notification for today's tasks
- [x] Verify `typecheck`, `lint`, `test`, and production `build`

## Change Description

1. **Mobile Drag-and-Drop Overlay Fix (`WeeklyBoard`)**
   - Previously, `WeekEdgeDropZone` rendered two full-height `w-16` overlays inside the board container on mobile, covering column headers (e.g., `Friday`) and adjacent columns while dragging sideways and intercepting drops via `weekFirstCollisionDetection`.
   - Added responsive `useIsDesktopBoard()` switching so only one pair of `week:prev` / `week:next` droppables mounts at a time:
     - **Mobile/tablet (`< 1024px`)**: renders a floating bottom drop bar (`fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))]`) when dragging, leaving day columns unobstructed for horizontal drag and auto-scroll.
     - **Desktop (`>= 1024px`)**: keeps slim side edge drop zones (`w-14`, offset `-left-3` / `-right-3`).
   - Raised `<DragOverlay zIndex={60}>` with `pointer-events-none` and an opaque `bg-card` surface so dragged cards stay clearly visible above drop zones.

2. **Fullscreen Canvas (`CanvasView`, `CanvasEditor`)**
   - Added `Fullscreen` / `Exit` (`Maximize2` / `Minimize2`) toggle button in `CanvasEditor`'s status strip.
   - When active (`effectiveFullscreen`), expands the editor pane to `fixed inset-0 z-[45] h-dvh w-screen bg-background` (sitting above workspace header/sidebar and below `Dialog` at `z-50`), locks `document.body.style.overflow`, and triggers `excalidrawApiRef.current?.refresh()` + `window.dispatchEvent(new Event("resize"))` on toggle so pointer coordinates stay accurate.

3. **Subtask Editing & Reordering (`TaskSubtasksEditor`, `TaskEditorDialog`, `task-activity.ts`)**
   - Added inline subtask title editing (edit pencil button or double-click, Enter/check to save, Escape/X to cancel).
   - Added `@dnd-kit/core` + `@dnd-kit/sortable` reordering with a dedicated `GripVertical` drag handle (`touch-none` + `PointerSensor` + `KeyboardSensor`).
   - When `moveCompletedSubtasksToBottom` is enabled, splits into separate open/completed `SortableContext` groups so items never snap back across the completion boundary.
   - Reindexes positions sequentially on add/reorder/delete and logs subtask renames and reorder actions in the task activity log.

4. **Deadline, Overdue & Daily 07:00 AM Notifications**
   - Extended `TaskrySettings` and Zod schema with backward-compatible defaults: `notificationsEnabled: true`, `deadlineReminderMinutes: 30`, `dailyDigestEnabled: true`, `dailyDigestTime: "07:00"`.
   - Added pure notification evaluator in `src/lib/utils/notifications.ts` for approaching deadlines, overdue timed tasks, grouped overdue date-only tasks, daily morning summaries (with `computeMsUntilNextDigest` scheduling), and deduplication keys.
   - Added `useTaskNotifications` hook (`src/hooks/use-task-notifications.ts`) using in-app `sonner` toasts, Service Worker `showNotification` (fallback to `new Notification`), `localStorage` deduplication, 30s polling, exact next-digest timeout, and focus/visibility checks—without adding any new dependencies.
   - Added `notificationclick` handler in `src/app/sw.ts` to focus/open the app.
   - Added a **Notifications** section in `SettingsView` with toggles, lead time selector, daily digest time input, browser permission request (SSR-safe via `useSyncExternalStore`), and test button.

## Modified Files

- `src/components/planner/weekly-board.tsx` — edit (responsive non-occluding week drop zones and raised `DragOverlay`)
- `src/components/canvas/canvas-view.tsx` — edit (fullscreen pane state, body scroll lock, derived `effectiveFullscreen`)
- `src/components/canvas/canvas-editor.tsx` — edit (fullscreen toggle button and Excalidraw resize refresh)
- `src/components/tasks/task-subtasks-editor.tsx` — edit (inline editing and `dnd-kit` drag-and-drop reordering)
- `src/components/tasks/task-editor-dialog.tsx` — edit (handlers for subtask rename, reorder, and position indexing)
- `src/lib/utils/task-activity.ts` — edit (activity log entries for subtask rename and reorder)
- `src/types/taskry.ts` — edit (notification settings fields)
- `src/lib/validations/taskry.ts` — edit (notification settings schema and defaults)
- `src/lib/utils/notifications.ts` — add (pure deadline/overdue/digest evaluation helpers)
- `src/hooks/use-task-notifications.ts` — add (notification scheduler and delivery hook)
- `src/app/sw.ts` — edit (`notificationclick` service worker handler)
- `src/components/settings/settings-view.tsx` — edit (Notifications settings section and test button)
- `src/components/layout/taskry-workspace.tsx` — edit (wire `useTaskNotifications` hook)
- `tests/notifications.test.ts` — add (7 unit tests)
- `tests/subtasks-editor.test.ts` — add (4 unit tests)
- `.agent-knowledge/dynamic/reports/tasks/027-mobile-dnd-fullscreen-subtasks-notifications.md` — add

## Review

- Result: All 5 requested items (1 bug fix + 4 features) implemented on branch `feature/mobile-dnd-fullscreen-subtasks-notifications` with zero new dependencies.
- Verification:
  - `pnpm typecheck` (`tsc --noEmit`): passed (0 errors)
  - `pnpm lint` (`eslint`): passed (0 errors, 2 pre-existing warnings)
  - `pnpm test` (`vitest run`): passed (27/27 files, 135/135 tests)
  - `pnpm build` (`next build` + Serwist SW bundle): passed (193 precache entries)
- Follow-up: Built-in browser/PWA notifications fire while Taskry is open or upon reopening after the scheduled time. If true background Web Push notifications while the app is completely closed are desired later, approve adding `web-push` + VAPID env keys + scheduled cron dispatch.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Automated unit tests (`notifications.test.ts`, `subtasks-editor.test.ts`, full suite) | Pass |
| 2 | TypeScript, ESLint, and Next.js + Serwist production build | Pass |
| 3 | Interactive mobile drag-and-drop, fullscreen canvas drawing, subtask touch drag, and real device OS notification delivery | Not tested (requires live browser/mobile device session) |
