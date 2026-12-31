# 027 — Mobile DnD Fix, Fullscreen Canvas, Subtask Edit/Reorder, and Notifications (with Web Push)

Date: 2026-12-31

## Checklist

- [x] Fix mobile drag-and-drop sideways overlay occlusion on the weekly board
- [x] Add fullscreen toggle mode to Excalidraw canvas editor
- [x] Add inline editing and drag-and-drop reordering for subtasks
- [x] Add deadline approaching and overdue notifications (client + Web Push)
- [x] Add daily 07:00 AM summary notification for today's tasks (client + Web Push)
- [x] Add PostgreSQL-backed Web Push subscriptions, VAPID dispatcher, cron endpoint, and GitHub Actions workflow
- [x] Verify `typecheck`, `lint`, `test`, and production `build`

## Change Description

### Part 1 — Committed in `7e3e971`
1. **Mobile Drag-and-Drop Overlay Fix (`WeeklyBoard`)**: Replaced occluding `w-16` side overlays on mobile/tablet (`< 1024px`) with a floating bottom bar drop zone (`Prev week` / `Next week`), kept slim outer edge strips on desktop, and raised `<DragOverlay zIndex={60}>`.
2. **Fullscreen Canvas (`CanvasView`, `CanvasEditor`)**: Added `Fullscreen` / `Exit` toggle expanding the canvas pane to `fixed inset-0 z-[45] h-dvh w-screen bg-background`, locking body scroll, and refreshing Excalidraw bounding dimensions.
3. **Subtask Editing & Reordering (`TaskSubtasksEditor`, `TaskEditorDialog`, `task-activity.ts`)**: Added inline title editing (pencil button / double-click, Enter/Escape) and `@dnd-kit` drag-and-drop reordering constrained cleanly when `moveCompletedSubtasksToBottom` is enabled, with activity logging for renames and reorders.
4. **In-App & Browser Notifications**: Added `notificationsEnabled`, `deadlineReminderMinutes`, `dailyDigestEnabled`, `dailyDigestTime` (`"07:00"`) settings, pure evaluators (`src/lib/utils/notifications.ts`), `useTaskNotifications` hook, Service Worker `notificationclick` handler, and Settings UI section.

### Part 2 — Background Web Push
5. **Timezone-Aware Evaluator (`src/lib/utils/notifications.ts`)**: Added `isValidTimeZone` and `toTimeZoneWallClockDate` so UTC cron servers evaluate `07:00` and deadline alerts in each subscription's exact local IANA timezone.
6. **PostgreSQL Push Storage (`src/lib/db/push.ts`, `src/lib/validations/push.ts`)**: Added `taskry_push_subscriptions` and `taskry_push_sent` tables with strict HTTPS endpoint & timezone validation and automatic 7-day pruning of sent deduplication keys.
7. **Web Push Dispatcher & API Routes (`src/lib/push/web-push.ts`)**: Used named ESM export `sendNotification` from `web-push@4.0.0` (verified compatible with Next.js 16 Turbopack) with automatic cleanup on HTTP `404`/`410`. Added:
   - `GET/POST/DELETE /api/push/subscribe` (authenticated via `checkAppAuth`)
   - `POST /api/push/test` (authenticated via `checkAppAuth`)
   - `GET/POST /api/cron/notifications` (protected by `CRON_SECRET` / `KEEPALIVE_SECRET` bearer token, fail-closed in production)
8. **Service Worker & Client UI**: Added `push` event listener in `src/app/sw.ts`, subscription client helper (`src/lib/push/client.ts`), and `PushNotificationsRow` in `SettingsView`.
9. **Cron Workflow & Env Docs**: Added `.github/workflows/push-notifications.yml` (runs every 15 minutes + manual dispatch) and documented `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, and `CRON_SECRET` in `.env.example`.

## Dependency Change Report

- **Added packages:**
  - `web-push@4.0.0` (`dependencies`, MPL-2.0, `https://github.com/web-push-libs/web-push`) — standard Web Push encryption & VAPID signing for closed-app PWA notifications. Zero install/lifecycle scripts.
  - `@types/web-push@3.6.4` (`devDependencies`, MIT, DefinitelyTyped) — TypeScript definitions (`web-push@4.0.0` does not ship bundled types).
- **Manifest/lockfile changes:** `package.json`, `pnpm-lock.yaml` (+13 runtime transitive packages, +1 dev types package).
- **Security verification (`pnpm audit --prod`):** 0 vulnerabilities in `web-push` or its transitive dependencies (`jws`, `asn1.js`, `http_ece`, `https-proxy-agent`). 11 pre-existing low/moderate findings remain in unrelated packages (`@serwist/turbopack > glob/minimatch` and `@excalidraw/excalidraw > katex`).
- **Notes / Risks:** `web-push@4.0.0` is pure ESM without a default export; imported via named export `import { sendNotification } from "web-push"`.

## Modified Files

- Part 1: `src/components/planner/weekly-board.tsx`, `src/components/canvas/canvas-view.tsx`, `src/components/canvas/canvas-editor.tsx`, `src/components/tasks/task-subtasks-editor.tsx`, `src/components/tasks/task-editor-dialog.tsx`, `src/lib/utils/task-activity.ts`, `src/types/taskry.ts`, `src/lib/validations/taskry.ts`, `src/lib/utils/notifications.ts`, `src/hooks/use-task-notifications.ts`, `src/components/layout/taskry-workspace.tsx`, `src/components/settings/settings-view.tsx`, `src/app/sw.ts`, `tests/notifications.test.ts`, `tests/subtasks-editor.test.ts`
- Part 2: `package.json`, `pnpm-lock.yaml`, `.env.example`, `.github/workflows/push-notifications.yml`, `src/app/sw.ts`, `src/app/api/push/subscribe/route.ts`, `src/app/api/push/test/route.ts`, `src/app/api/cron/notifications/route.ts`, `src/lib/db/push.ts`, `src/lib/push/web-push.ts`, `src/lib/push/client.ts`, `src/lib/utils/notifications.ts`, `src/lib/validations/push.ts`, `src/components/settings/push-notifications-row.tsx`, `src/components/settings/settings-view.tsx`, `tests/web-push.test.ts`

## Review

- Result: Both Part 1 (bug fix + 4 features) and Part 2 (true background Web Push) implemented and verified.
- Verification:
  - `pnpm typecheck`: passed (0 errors)
  - `pnpm lint`: passed (0 errors, 2 pre-existing warnings)
  - `pnpm test`: passed (28/28 files, 139/139 tests)
  - `pnpm build`: passed (193 precache entries, all API routes compiled cleanly)
- Follow-up (user deployment configuration): Generate VAPID keys with `npx web-push generate-vapid-keys`, set `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, and `CRON_SECRET` on the server host, and add `CRON_SECRET` (plus existing `TASKRY_APP_URL`) in GitHub repository secrets/variables.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Automated unit tests (`notifications.test.ts`, `subtasks-editor.test.ts`, `web-push.test.ts`, full suite) | Pass |
| 2 | TypeScript, ESLint, and Next.js + Serwist production build | Pass |
| 3 | End-to-end Web Push delivery on real mobile device (with live VAPID keys + cron) | Not tested (requires deployed HTTPS host and user-provisioned VAPID keys) |
