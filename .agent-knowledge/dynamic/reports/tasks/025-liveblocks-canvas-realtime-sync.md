# 025 — Liveblocks Real-Time Canvas Sync & Live Cursors

Date: 2026-12-28

## Checklist

- [x] Create feature branch `feature/liveblocks-canvas-sync` from `develop`.
- [x] Install `@liveblocks/client` and `@liveblocks/node`.
- [x] Add `LIVEBLOCKS_SECRET_KEY=` placeholder to `.env.example` and allow Liveblocks HTTPS/WSS in `next.config.ts` CSP.
- [x] Implement `POST /api/liveblocks-auth` protected by `checkAppAuth(request)`, strict `canvas:<id>` validation, and graceful `503` fallback when unconfigured.
- [x] Fix stale IndexedDB `initialData` mount bug in `CanvasView`/`CanvasEditor` using `excalidrawAPI.updateScene` + `reconcileElements`, add `visibilitychange`/`online` refetch, and flush pending autosave on unmount.
- [x] Add real-time element delta sync, size-guarded image file broadcast, live cursor/pointer presence (`collaborators`), and auto-disconnect on hidden tabs to conserve the 3,000 collab-minutes/month Free Tier quota.
- [x] Add unit/API tests in `tests/liveblocks-canvas.test.ts` without modifying existing tests.
- [x] Verify `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.

## Change Description

Implemented Workflow `005-liveblocks-canvas-realtime-sync.md` to eliminate cross-device divergence on Taskry's Excalidraw canvases while keeping PostgreSQL (`taskry_canvases`) as the canonical source of truth and IndexedDB as the offline cache.

- **Auth & Security:** Added `POST /api/liveblocks-auth` reusing `checkAppAuth(request)` (session cookie + CSRF guard) and validating room IDs strictly against `canvas:<safe-id>` (rejecting wildcards/traversal with `400`, missing secret with `503`). Updated `next.config.ts` `connect-src` CSP to permit `https://*.liveblocks.io wss://*.liveblocks.io`.
- **Stale Cache & Save Flush Fixes:** `CanvasView` now refetches summaries and active canvas scenes with `cache: "no-store"` on `visibilitychange` and `online`, and passes a refresh callback to `CanvasEditor`. `CanvasEditor` applies newer server snapshots into the mounted Excalidraw instance via `reconcileElements` + `excalidrawAPI.updateScene` instead of remaining stuck on initial IndexedDB data, and flushes pending debounced saves with `keepalive: true` on unmount/canvas switch.
- **Liveblocks Sync & Live Cursors:** Added `src/lib/canvas/liveblocks-sync.ts` and `src/hooks/use-canvas-realtime.ts` for throttled element delta broadcasts, new file broadcasts (1 MB per-file guard), `SCENE_SAVED` signals, and live cursor/pointer presence (`sessionStorage` per-tab identity with device label + deterministic color). Automatically leaves the Liveblocks room when the tab is hidden or offline, and displays a compact `Live · N` / `Connecting...` / `Local` indicator in the editor status bar.

## Modified Files

- `package.json` — edit (added `@liveblocks/client` and `@liveblocks/node`)
- `pnpm-lock.yaml` — edit (updated dependency lockfile)
- `.env.example` — edit (added `LIVEBLOCKS_SECRET_KEY=` documentation)
- `next.config.ts` — edit (allowed `https://*.liveblocks.io wss://*.liveblocks.io` in CSP `connect-src`)
- `src/lib/canvas/liveblocks-sync.ts` — add (room ID validation, presence identity, event filters, file broadcast guard)
- `src/app/api/liveblocks-auth/route.ts` — add (authenticated Liveblocks token endpoint)
- `src/hooks/use-canvas-realtime.ts` — add (Liveblocks room lifecycle, visibility auto-disconnect, throttled sync & presence)
- `src/components/canvas/canvas-view.tsx` — edit (`no-store` fetches, `visibilitychange`/`online` refresh, `onRequestRefresh` prop)
- `src/components/canvas/canvas-editor.tsx` — edit (`excalidrawAPI`, `reconcileElements`, live cursor rendering, live status indicator, unmount flush)
- `tests/liveblocks-canvas.test.ts` — add (unit and auth-route tests)
- `.agent-knowledge/dynamic/workflows/005-liveblocks-canvas-realtime-sync.md` — add / updated to `COMPLETE`
- `.agent-knowledge/dynamic/reports/tasks/025-liveblocks-canvas-realtime-sync.md` — add

## Review

- Result: Implemented and verified locally on branch `feature/liveblocks-canvas-sync`.
- Verification:
  - `pnpm typecheck` — passed (0 errors)
  - `pnpm lint` — passed (0 errors, 2 pre-existing warnings in `login-form.tsx` and `taskry-workspace.tsx`)
  - `pnpm test` — passed (24/24 files, 115/115 tests)
  - `pnpm build` — passed (Next.js 16.5.3 Turbopack + Serwist SW, `/api/liveblocks-auth` registered)
  - `git diff --stat -- tests/` — clean (no existing test files modified)
- Follow-up: Manual 2-tab / 2-device browser verification recommended against live Liveblocks credentials, then commit/merge branch into `develop` when ready.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | 2-tab / 2-device live drawing sync (shapes, moves, deletes) | Not tested (requires live browser session with running dev server) |
| 2 | Live cursor/pointer visibility with color and device label | Not tested (requires live browser session) |
| 3 | Tab-hide disconnects Liveblocks WS and rejoins on visibility restore | Not tested (requires browser DevTools WS inspection) |
| 4 | Reload preserves PostgreSQL scene without stale IndexedDB overwrite | Not tested (requires live browser + DB session) |
