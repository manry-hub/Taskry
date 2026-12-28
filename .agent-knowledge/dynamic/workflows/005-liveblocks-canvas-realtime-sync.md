# Implementation Workflow 005: Liveblocks Real-Time Canvas Sync & Live Cursors

**Status:** `COMPLETE`  
**Target Outcome:** Real-time multi-device Excalidraw canvas synchronization (elements, embedded files, and live cursor/pointer presence) powered by Liveblocks Free Tier (`@liveblocks/client` + `@liveblocks/node`), while preserving PostgreSQL (`taskry_canvases`) as the canonical source of truth, IndexedDB as offline cache, and auto-disconnect on hidden tabs to conserve the 3,000 collab-minutes/month quota.  
**Owner:** Workspace Maintainer / Implementation Agent  
**References:**

- [Workflow 004: Excalidraw Canvas](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/workflows/004-excalidraw-canvas.md)
- [src/components/canvas/canvas-view.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/canvas/canvas-view.tsx)
- [src/components/canvas/canvas-editor.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/canvas/canvas-editor.tsx)
- [src/lib/canvas/scene-helpers.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/canvas/scene-helpers.ts)
- [src/lib/db/canvas.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/db/canvas.ts)
- [src/lib/auth/session.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/auth/session.ts)
- [next.config.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/next.config.ts)
- [.env.example](file:///home/ughway/Debiancode/Myprojects/Taskry/.env.example)

---

## 1. Objective and Scope

### Objective

Eliminate cross-device divergence on Taskry's Excalidraw canvases by fixing the existing IndexedDB `initialData` stale-mount bug and adding a low-overhead real-time collaboration layer with Liveblocks (`broadcastEvent` + `presence` + Excalidraw `reconcileElements`), including live cursor/pointer rendering across connected devices.

### In Scope

- Create feature branch `feature/liveblocks-canvas-sync` from `develop` before any edits or commits.
- Install `@liveblocks/client` and `@liveblocks/node`.
- Add `LIVEBLOCKS_SECRET_KEY=` placeholder to `.env.example` (already configured locally in `.env` by user).
- Update `Content-Security-Policy` `connect-src` in `next.config.ts` to allow Liveblocks WebSocket/HTTPS endpoints (`wss://*.liveblocks.io` and `https://*.liveblocks.io`).
- Implement `POST /api/liveblocks-auth` guarded by `checkAppAuth(request)` with strict `canvas:<id>` room ID validation and graceful `503` when `LIVEBLOCKS_SECRET_KEY` is unset.
- Fix baseline canvas consistency issues in `CanvasView` and `CanvasEditor`:
  - Sync newer server scenes into the mounted Excalidraw instance via `excalidrawAPI.updateScene(...)` instead of relying only on initial mount `initialData` from IndexedDB.
  - Refetch active canvas metadata/scene on `visibilitychange` (tab becoming visible) and `online` events.
  - Flush pending debounced autosaves on unmount / canvas switch.
- Build a dedicated real-time sync module (`src/lib/canvas/liveblocks-sync.ts`) and React hook (`src/hooks/use-canvas-realtime.ts`) handling:
  - Room lifecycle (`enterRoom("canvas:" + canvasId)` when visible, automatic `leave()` when `document.hidden` or unmounted to save free-tier collaboration minutes).
  - Throttled element delta broadcasts and incremental `files` sync for newly added images.
  - Echo-free remote merging using Excalidraw `reconcileElements` (version/versionNonce based merge).
  - **Live cursor/pointer presence**: broadcast pointer position, tool button state, and lightweight device label/color via Liveblocks presence; render via `excalidrawAPI.updateScene({ collaborators })`.
  - Graceful degradation to local/PostgreSQL mode if Liveblocks is unavailable, unconfigured, or hits monthly quota limits.
- Compact real-time status indicator in `CanvasEditor`'s status bar (`Live · N`, `Connecting...`, or `Local`) alongside existing `Saved` / `Saving...` / `Unsaved changes` / `Save failed` states.
- Unit/API tests covering `/api/liveblocks-auth`, room ID validation, and sync merge helpers.
- Verification (`pnpm typecheck`, `pnpm lint`, `pnpm test`, and manual 2-tab/device checklist).

### Out of Scope

- Migrating canonical canvas storage from PostgreSQL (`taskry_canvases`) to Liveblocks Storage (avoids 10 MB/room Liveblocks Storage ceiling and keeps PostgreSQL authoritative).
- Adding multi-user accounts or RBAC (Taskry remains a single-user workspace with multiple devices).
- Changing `/api/tasks`, Notes, Quiz, or Pomodoro sync behavior.
- Adding a self-hosted WebSocket server (Hocuspocus / PartyServer).
- Upgrading Liveblocks beyond the Free Tier.

### Assumptions and Open Questions

- **Verified:** `LIVEBLOCKS_SECRET_KEY` is already added to `.env` (value never inspected or committed).
- **Verified:** Current git branch is `main`; implementation must branch `feature/liveblocks-canvas-sync` from `develop` before editing code.
- **Verified:** Liveblocks Free Tier provides 3,000 collaboration minutes/month, 500 monthly active rooms, and 10 simultaneous connections per room — sufficient for single-user multi-device use when auto-disconnecting hidden tabs.
- **Verified:** `src/app/sw.ts` already enforces `NetworkOnly` for `/api/*`, so `/api/liveblocks-auth` will never be cached by the Service Worker.
- **Assumption:** Device display names in live cursors can be auto-generated per tab/session (e.g., `Desktop · A1`, `Mobile · B4` with a deterministic accent color from a small palette) since Taskry is single-user.

---

## 2. Staged Execution Plan

### Stage 1: Branch Setup, Dependencies, Environment, and CSP

**Objective:** Prepare the repository branch, Liveblocks SDK packages, env documentation, and CSP rules.

1. Verify clean working tree and branch `feature/liveblocks-canvas-sync` from `develop`.
2. Install `@liveblocks/client` and `@liveblocks/node` with `pnpm add @liveblocks/client @liveblocks/node`.
3. Add `LIVEBLOCKS_SECRET_KEY=` (with a brief server-only comment) to `.env.example`.
4. Update `Content-Security-Policy` `connect-src` in `next.config.ts` to include `https://*.liveblocks.io wss://*.liveblocks.io`.

**Exit Criteria:**

- [ ] Active branch is `feature/liveblocks-canvas-sync` branched from `develop`.
- [ ] `package.json` and `pnpm-lock.yaml` declare `@liveblocks/client` and `@liveblocks/node`.
- [ ] `.env.example` documents `LIVEBLOCKS_SECRET_KEY` with no secret values committed.
- [ ] `next.config.ts` CSP allows Liveblocks HTTPS and WSS traffic.

### Stage 2: Secure Auth Endpoint & Room Validation

**Objective:** Provide a fail-closed Next.js auth endpoint compatible with Taskry's existing single-user cookie authentication.

1. Add pure helpers in `src/lib/canvas/liveblocks-sync.ts` (or `src/lib/validations/canvas.ts`):
   - `buildCanvasRoomId(canvasId: string): string` (`canvas:<id>`).
   - `isValidCanvasRoomId(room: unknown): room is string` (rejects empty, oversized, or non-`canvas:` IDs).
   - `getDevicePresenceIdentity()` (generates lightweight tab/device label like `Device · XXXX` and stable cursor color stored in `sessionStorage`).
2. Create `src/app/api/liveblocks-auth/route.ts`:
   - Guard with `checkAppAuth(request)` (returns `403` on cross-origin CSRF, `401` on missing/invalid session when auth is enabled).
   - Return `503` with `NO_STORE_HEADERS` if `LIVEBLOCKS_SECRET_KEY` is missing/empty.
   - Validate request body `{ room }` with `isValidCanvasRoomId(room)` (return `400` if invalid).
   - Create Liveblocks session via `liveblocks.prepareSession(userId, { userInfo })`, call `session.allow(room, session.FULL_ACCESS)`, and return `session.authorize()` response with `NO_STORE_HEADERS`.

**Exit Criteria:**

- [ ] Unauthenticated/cross-origin requests are rejected (`401`/`403`) when auth is enabled.
- [ ] Invalid room names outside `canvas:<id>` are rejected (`400`).
- [ ] Missing `LIVEBLOCKS_SECRET_KEY` returns `503` cleanly without crashing.
- [ ] Valid authenticated requests receive a Liveblocks access token.

### Stage 3: Baseline Canvas Consistency Fixes

**Objective:** Fix the underlying stale-IndexedDB-mount and unsaved-unmount bugs so both REST and real-time modes stay reliable.

1. Update `src/components/canvas/canvas-view.tsx`:
   - Ensure server `GET /api/canvases/[id]` responses always flow to `CanvasEditor` with a freshness signal (`updatedAt`) rather than remaining stuck on stale IndexedDB `initialData`.
   - Re-fetch the active canvas (and list summaries) when the window regains visibility (`visibilitychange`) or reconnects (`online`).
2. Update `src/components/canvas/canvas-editor.tsx`:
   - Capture the Excalidraw imperative handle (`excalidrawAPI={setExcalidrawApi}`).
   - When a newer server snapshot arrives (and the local editor has no unsaved edits or after reconciling), apply it via `excalidrawAPI.updateScene(...)` and update `savedVersionRef` / `lastSavedJsonRef` without triggering a phantom autosave.
   - Flush pending debounced autosave on unmount / canvas switch (using `keepalive` or immediate async `persist()` after updating IndexedDB first).

**Exit Criteria:**

- [ ] Opening a canvas updated on another device always displays the latest PostgreSQL scene after server fetch completes (even if IndexedDB held an older snapshot).
- [ ] Returning to a background tab or coming back online refreshes the active canvas scene from PostgreSQL.
- [ ] Switching canvases within 1.5s of an edit does not discard the pending save.

### Stage 4: Liveblocks Real-Time Sync & Live Cursors

**Objective:** Synchronize Excalidraw elements, newly added embedded image files, and live cursor/pointer presence in real time while conserving free-tier quota.

1. Define typed Liveblocks room events and presence types in `src/lib/canvas/liveblocks-sync.ts`:
   - Presence: `{ name: string; color: string; pointer?: { x: number; y: number; tool: "pointer" | "laser" }; button?: "up" | "down" }`.
   - Room events:
     - `{ type: "SCENE_DELTA"; clientId: string; elements: readonly Record<string, unknown>[] }` (throttled ~80–120 ms, sent only when scene version actually advances).
     - `{ type: "FILE_ADD"; clientId: string; fileId: string; file: Record<string, unknown> }` (sent once per newly added image ID; size-guarded before broadcast).
     - `{ type: "SCENE_SAVED"; clientId: string; updatedAt: string }` (signals other devices that PostgreSQL snapshot has updated so they can sync if needed).
2. Create `src/hooks/use-canvas-realtime.ts`:
   - Lazily create a singleton `Liveblocks` client with `authEndpoint: "/api/liveblocks-auth"` and `throttle: 60`.
   - Join `canvas:<canvasId>` only when `!document.hidden` and browser is online; call `leave()` automatically on `document.hidden`, `offline`, or unmount.
   - On rejoin after visibility/online restore, trigger a callback to fetch latest PostgreSQL snapshot so any edits made while disconnected are reconciled immediately.
   - Expose `{ liveStatus: "connecting" | "live" | "local" | "paused", peerCount: number, broadcastElements, broadcastFiles, broadcastPointer, broadcastSaved }`.
3. Integrate `useCanvasRealtime` into `src/components/canvas/canvas-editor.tsx`:
   - Ignore self-originated broadcasts (`clientId` match) and mark remote `updateScene` applications with an `isApplyingRemoteRef` guard so they never echo-broadcast back or mark the scene erroneously dirty.
   - Merge incoming elements with local elements using Excalidraw's `reconcileElements(localElements, remoteElements, appState)`.
   - Wire `onPointerUpdate` on `<Excalidraw>` (throttled) to `broadcastPointer`, and subscribe to Liveblocks `others` updates to update `excalidrawAPI.updateScene({ collaborators })` for live cursor rendering.
   - Add a compact, unobtrusive live status badge in the editor status strip (`Live · N` with subtle emerald dot when connected, `Connecting...`, or `Local` when offline/unconfigured/hidden).

**Exit Criteria:**

- [ ] Edits drawn on Device 1 appear on Device 2 in near real time without refreshing.
- [ ] Live cursors/pointers with color + device label move smoothly across devices.
- [ ] Remote updates do not trigger echo loops or phantom `PUT` storms.
- [ ] Hiding the browser tab disconnects from Liveblocks; returning reconnects and reconciles with PostgreSQL.
- [ ] If Liveblocks fails/is unconfigured, canvas editing & PostgreSQL autosave continue working seamlessly (`Local` mode).

### Stage 5: Automated Tests, Verification, and Living Docs

**Objective:** Verify security, build integrity, lint/type safety, and multi-device behavior; record completion in living docs.

1. Add Vitest tests (`tests/liveblocks-canvas.test.ts`):
   - `isValidCanvasRoomId` / `buildCanvasRoomId` validation edge cases.
   - `POST /api/liveblocks-auth` returns `401` (auth enabled, no cookie), `403` (cross-origin), `400` (invalid room), and `503` (missing secret key).
   - Remote element merge/echo-guard helper logic.
2. Run verification suite in-session:
   - `pnpm typecheck`
   - `pnpm lint`
   - `pnpm test`
   - `pnpm build` (confirm Serwist/Turbopack production build succeeds with new packages)
3. Verify existing tests remain unmodified via `git diff --stat -- tests/`.
4. Create/update numbered task report in `.agent-knowledge/dynamic/reports/tasks/` documenting changes and verification results.

**Exit Criteria:**

- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` all exit 0.
- [ ] New tests cover auth endpoint guards and room validation.
- [ ] Manual 2-tab / 2-device check confirms live element sync, live cursors, tab-hide disconnect, and PostgreSQL persistence.

---

## 3. Dependencies, Risks, and Rollback

### Dependencies

- Liveblocks account and `LIVEBLOCKS_SECRET_KEY` (already placed in `.env`).
- `@liveblocks/client` and `@liveblocks/node` compatible with Next.js `16.5.3` / React `19.2.4`.
- `@excalidraw/excalidraw` (`^0.18.1`) exports: `reconcileElements`, `ExcalidrawImperativeAPI`, `Collaborator`, `onPointerUpdate`.

### Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Liveblocks Free Tier 3,000 min/month quota exhausted | Real-time pauses until next month | Auto-`leave()` room when `document.hidden`; show `Local` status gracefully; PostgreSQL + refetch fallback stays intact. |
| Echo loop (Device A updates → Device B applies → Device B broadcasts back) | Network/CPU storm & quota burn | Guard remote updates with `clientId` filtering + `isApplyingRemoteRef` / `getSceneVersion` check before broadcasting. |
| Oversized broadcast payload when pasting large images | Liveblocks message rejected or dropped | Broadcast only newly added image files under a conservative size guard; fall back to PostgreSQL `PUT` + `SCENE_SAVED` notification. |
| Liveblocks `broadcastEvent` misses edits made while a device was disconnected | Temporary divergence between devices | Keep PostgreSQL as canonical source of truth; on rejoin/visibility/online, refetch `GET /api/canvases/[id]` and merge via `reconcileElements`. |
| CSP blocks Liveblocks WebSocket in production | Real-time silently fails to connect | Explicitly add `https://*.liveblocks.io wss://*.liveblocks.io` to `connect-src` in `next.config.ts` and verify in browser DevTools. |

### Rollback or Recovery

- Because PostgreSQL (`taskry_canvases`) schema and `/api/canvases*` contracts remain unchanged, rolling back simply requires reverting the `feature/liveblocks-canvas-sync` merge (or unsetting `LIVEBLOCKS_SECRET_KEY` to instantly disable real-time while keeping REST + IndexedDB canvas editing functional).

---

## 4. Verification and Acceptance Criteria

| Check | Method | Acceptance Criteria |
| --- | --- | --- |
| Auth & CSRF protection | `tests/liveblocks-canvas.test.ts` | `/api/liveblocks-auth` rejects unauthenticated (`401`), cross-origin (`403`), invalid room (`400`), and missing key (`503`). |
| Type safety | `pnpm typecheck` | Exit code 0 with zero errors. |
| Lint | `pnpm lint` | Exit code 0 with zero new errors. |
| Unit & integration tests | `pnpm test` | All existing and new tests pass. |
| Production build | `pnpm build` | Build succeeds cleanly with `@liveblocks/*` and updated CSP. |
| Multi-device live sync & cursors | Manual test (2 tabs / 2 devices) | Shapes, text, moves, deletions, and colored live cursors sync immediately across devices. |
| Tab-hide quota conservation | Manual DevTools Network WS check | Switching tab away leaves/closes the Liveblocks room; returning reconnects and reconciles. |
| Persistence & fallback | Manual refresh + offline test | Reloading keeps latest PostgreSQL scene; stale IndexedDB never permanently masks newer server data. |

---

## 5. Completion and Handoff

- [ ] All staged exit criteria and acceptance criteria are met.
- [ ] Relevant living documentation, ADRs, and specifications are updated or linked.
- [ ] The task report records actual changes and verification results.

Next step: Confirm this workflow (`005-liveblocks-canvas-realtime-sync.md`) to begin execution on branch `feature/liveblocks-canvas-sync`.
