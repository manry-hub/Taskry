# Implementation Workflow 006: Public Share Links for Canvas and Notes (Phase 1)

**Status:** `COMPLETE`  
**Target Outcome:** Authenticated owner can share individual Excalidraw canvases or Markdown notes via unguessable public links (`/share/canvas/[token]` and `/share/notes/[token]`) with `off` / `view` / `edit` permission, real-time Liveblocks support for shared canvases (`READ_ACCESS` for view, `FULL_ACCESS` for edit), safe single-note OCC patching for shared notes, and an **Active Shared Links** management section in Settings.  
**Owner:** Primary Engineering Session  
**References:**

- [src/app/(workspace)/layout.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/app/(workspace)/layout.tsx)
- [src/lib/auth/session.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/auth/session.ts)
- [src/lib/db/canvas.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/db/canvas.ts)
- [src/lib/db/mutate.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/db/mutate.ts)
- [src/lib/db/postgres.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/db/postgres.ts)
- [src/app/api/liveblocks-auth/route.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/app/api/liveblocks-auth/route.ts)
- [src/components/settings/settings-view.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/settings/settings-view.tsx)
- [src/app/sw.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/app/sw.ts)
- `.agent-knowledge/dynamic/workflows/005-liveblocks-canvas-realtime-sync.md`

---

## 1. Objective and Scope

### Objective

Allow Taskry's single authenticated owner to selectively expose individual canvases or notes to unauthenticated public visitors via revocable, high-entropy share links with explicit `view` or `edit` permissions, without exposing any other workspace data or modifying the `schemaVersion: 1` backup document schema.

### In Scope

1. Dedicated PostgreSQL table `taskry_shares` storing active share grants (`resource_type`: `'canvas' | 'note'`, `resource_id`, unique `token`, `access`: `'view' | 'edit'`, timestamps).
2. Owner-authenticated share management APIs (`checkAppAuth`):
   - `GET /api/shares` — list all active shared links enriched with current canvas/note titles (and flag orphaned entries if the target was deleted).
   - `PUT /api/shares` — enable/update share access (`view` / `edit`) or regenerate token for a single canvas or note.
   - `DELETE /api/shares/[id]` — revoke a share link immediately.
3. Public, token-gated APIs (no owner cookie required, strict token & permission enforcement, `Cache-Control: no-store`, CSRF same-origin check on mutations):
   - `GET /api/share/[token]` — fetch **only** the single shared canvas or note + its access mode (`view` | `edit`).
   - `PUT /api/share/[token]` — update **only** the shared canvas scene/title (via `upsertCanvas`) or the single shared note title/content (via existing `mutateTaskryDocument` OCC retry) when `access === 'edit'`.
4. Liveblocks authorization extension in `POST /api/liveblocks-auth`:
   - Accept optional `shareToken` for unauthenticated canvas visitors; verify `shareToken` matches `canvas:<id>` in `taskry_shares`.
   - Grant `READ_ACCESS` when `access === 'view'` and `FULL_ACCESS` when `access === 'edit'`, with guest `userInfo: { name: "Guest" }`.
5. Public Next.js App Router pages **outside** `src/app/(workspace)/` (so they bypass workspace login redirect):
   - `src/app/share/canvas/[token]/page.tsx` — standalone Excalidraw viewer/editor (read-only mode for `view`, editable + autosave for `edit`, Liveblocks real-time sync with live cursors).
   - `src/app/share/notes/[token]/page.tsx` — standalone Markdown note viewer/editor (read-only view for `view`, editable + debounced autosave for `edit`).
6. Owner UI controls:
   - Compact **Share** popover/dialog button on the Canvas editor toolbar and Notes editor toolbar (toggle `Off` / `View` / `Edit`, copy full link, regenerate link).
   - **Shared Links** section inside [settings-view.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/settings/settings-view.tsx) listing every active share link with type badge (`Canvas` / `Note`), item title, access switcher (`View` / `Edit`), copy link button, open link button, regenerate button, and revoke button.
7. Unit & route tests in `tests/public-shares.test.ts` covering token validation, `taskry_shares` helper logic, permission checks (`view` rejects `PUT` with `403`), owner auth checks on `/api/shares`, and Liveblocks `shareToken` authorization.

### Out of Scope

- Multi-user accounts, sign-up flows, or per-visitor identity/login.
- Link expiration dates (`expires_at`) or per-link passwords (deferred to Phase 2).
- Real-time character-by-character CRDT collaboration (Yjs) for Notes (Notes `edit` mode uses debounced autosave via `PUT /api/share/[token]`).
- Sharing tasks, custom lists, quiz sessions, or settings.
- Rate limiting via external Redis (use payload size validation + Zod bounds in Phase 1; document external rate limiting as optional hardening).

### Assumptions and Open Questions

- `taskry_shares` is a separate table so `taskry_state` (`schemaVersion: 1`) and JSON backups remain untouched and never leak share tokens.
- Default state for every canvas and note is unshared (no row in `taskry_shares`). Deleting/revoking a row immediately invalidates the link (`404`).
- `src/app/sw.ts` already enforces `NetworkOnly` for `/api/*`, so `/api/shares*` and `/api/share/*` are never cached by the Service Worker.
- For public `share/canvas/[token]`, Excalidraw uses `viewModeEnabled={access === "view"}` and skips owner IndexedDB (`taskry_canvas_db`) writes so guest browsers stay isolated.

---

## 2. Staged Execution Plan

### Stage 1: Database Layer, Validation, and Types

**Objective:** Add the `taskry_shares` schema, TypeScript types, Zod schemas, and CRUD/token helpers without altering `taskry_state` or `taskry_canvases`.

1. Create `src/types/share.ts` defining `ShareResourceType` (`"canvas" | "note"`), `ShareAccess` (`"view" | "edit"`), `ShareRecord`, and `ActiveShareItem` (enriched with `resourceTitle` and `resourceExists`).
2. Create `src/lib/validations/share.ts` with:
   - `shareTokenSchema` (strict URL-safe pattern `^[A-Za-z0-9_-]{24,96}$`).
   - `upsertShareSchema` (`resourceType`, `resourceId`, `access`, optional `regenerate: boolean`).
   - `publicUpdateNoteSchema` (`title?`, `content?` with reasonable length bounds).
   - `publicUpdateCanvasSchema` (reusing `updateCanvasSchema` with `MAX_CANVAS_SCENE_BYTES` guard).
3. Create `src/lib/db/shares.ts` with `ensureSharesSchema(pool)`:
   - `CREATE TABLE IF NOT EXISTS taskry_shares` with `id TEXT PRIMARY KEY`, `token TEXT UNIQUE NOT NULL`, `resource_type TEXT NOT NULL CHECK (resource_type IN ('canvas', 'note'))`, `resource_id TEXT NOT NULL`, `access TEXT NOT NULL CHECK (access IN ('view', 'edit'))`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`, and `UNIQUE (resource_type, resource_id)`.
   - `generateShareToken()` using `crypto.randomBytes(24).toString("base64url")`.
   - `listActiveShares()`, `getShareByResource(type, id)`, `getShareByToken(token)`, `upsertShare(...)`, `revokeShareById(id)`.
4. Reuse existing `mutateTaskryDocument` from [mutate.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/db/mutate.ts) for public note updates so owner task/note edits are never overwritten.

**Exit Criteria:**

- [ ] `taskry_shares` schema initializes lazily and safely on first call.
- [ ] `upsertShare` generates a new token on creation or when `regenerate: true`, preserving the existing token when only switching `view` <-> `edit`.
- [ ] `revokeShareById` removes the row cleanly and returns not-found if missing.

### Stage 2: Owner Share APIs, Public Share APIs, and Liveblocks Auth

**Objective:** Expose strictly separated owner management routes and token-gated public routes, plus scoped Liveblocks room tokens for shared canvases.

1. Create `src/app/api/shares/route.ts` (`GET`, `PUT`, guarded by `checkAppAuth`):
   - `GET`: lists all active shares enriched with titles from `listCanvases()` and `readTaskryDocument().document.notes`.
   - `PUT`: validates target resource exists (`getCanvasById` or note lookup) before creating/updating share row.
2. Create `src/app/api/shares/[id]/route.ts` (`DELETE`, guarded by `checkAppAuth`): revokes share by ID.
3. Create `src/app/api/share/[token]/route.ts` (`GET`, `PUT`):
   - `GET`: validates token format & DB row; returns `{ share: { resourceType, access, updatedAt }, canvas }` or `{ share, note }` (never other notes/tasks/settings). Returns `404` if unknown/revoked.
   - `PUT`: enforces `isSameOriginRequest(request)` (CSRF guard), verifies `share.access === "edit"` (`403` if `"view"`), validates payload with Zod, and updates only the single canvas (`upsertCanvas`) or single note (`mutateTaskryDocument`).
4. Update [src/app/api/liveblocks-auth/route.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/app/api/liveblocks-auth/route.ts):
   - Parse optional `shareToken` from JSON body.
   - If owner session is valid (`isRequestAuthenticated(request)`), keep existing `FULL_ACCESS` `"taskry-owner"` behavior.
   - Otherwise, if `shareToken` is provided and valid, check `getShareByToken(shareToken)` matches `resourceType === "canvas"` and `room === buildCanvasRoomId(share.resourceId)`. Grant `READ_ACCESS` for `"view"` or `FULL_ACCESS` for `"edit"` with `userInfo: { name: "Guest" }`.
   - Keep `isSameOriginRequest(request)` CSRF check and return `401`/`403` if neither auth path succeeds.

**Exit Criteria:**

- [ ] Unauthenticated requests to `/api/shares*` return `401` when auth is enabled.
- [ ] `GET /api/share/[invalid]` returns `404` with `NO_STORE_HEADERS`.
- [ ] `PUT /api/share/[viewToken]` returns `403`.
- [ ] `POST /api/liveblocks-auth` grants `READ_ACCESS` for view-only share tokens and `FULL_ACCESS` for edit share tokens (and rejects mismatched rooms).

### Stage 3: Public Share Pages (`/share/canvas/[token]` & `/share/notes/[token]`)

**Objective:** Build clean, standalone public pages outside `(workspace)` that do not redirect to `/login` and never load private workspace shell/data.

1. Create `src/components/share/shared-canvas-client.tsx`:
   - Loads canvas via `GET /api/share/[token]` with `cache: "no-store"`.
   - Reuses Excalidraw dynamic import + `useCanvasRealtime` (extended with optional `shareToken` prop sent to `/api/liveblocks-auth`).
   - Enforces `viewModeEnabled={access === "view"}` and disables autosave/broadcast writes in `"view"` mode.
   - In `"edit"` mode, debounces `PUT /api/share/[token]` (1500 ms + unmount `keepalive` flush) and broadcasts real-time updates + live cursors via Liveblocks.
   - Renders compact minimal header: Taskry logo mark, canvas title, `View only` / `Can edit` badge, live status indicator (`Live · N` / `Connecting...` / `Local`), and save status.
2. Create `src/components/share/shared-note-client.tsx`:
   - Loads note via `GET /api/share/[token]` with `cache: "no-store"`.
   - Reuses `MarkdownLiveEditor` (or clean read-only Markdown view for `"view"` mode) with editable title/body in `"edit"` mode + debounced `PUT /api/share/[token]` autosave + manual Save button + unmount flush.
   - Shows clean `404` / unavailable state when link is revoked or invalid.
3. Create App Router pages:
   - `src/app/share/canvas/[token]/page.tsx`
   - `src/app/share/notes/[token]/page.tsx`
   - Mark `export const dynamic = "force-dynamic";` so revoked links never serve stale SSR content.

**Exit Criteria:**

- [ ] Both `/share/canvas/[token]` and `/share/notes/[token]` open cleanly without `/login` redirect.
- [ ] View-only visitors cannot edit or persist changes.
- [ ] Revoked/unknown tokens render a clear "Link unavailable or revoked" screen.

### Stage 4: Owner Share Controls & Settings Active Links Panel

**Objective:** Give the owner fast in-context Share buttons in Canvas and Notes, plus a central **Active Shared Links** list inside Settings.

1. Create reusable `src/components/share/share-dialog.tsx`:
   - Triggered from a compact `Share` button (`Share2` icon).
   - Loads current status from `GET /api/shares` (filtered to resource) or accepts initial status.
   - Controls: access selector (`Private / Off`, `Anyone with link can view`, `Anyone with link can edit`), full share URL box with `Copy link` button, `Open link` link, and `Reset link` (regenerate token) action.
2. Wire `ShareDialog` into:
   - `src/components/canvas/canvas-editor.tsx` (in the canvas header next to status controls).
   - `src/components/notes/notes-view.tsx` (in the active note header toolbar).
3. Create `src/components/settings/shared-links-section.tsx` and mount it in [src/components/settings/settings-view.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/settings/settings-view.tsx):
   - Fetches `GET /api/shares` with `cache: "no-store"` on mount + manual Refresh button.
   - Displays summary count (e.g., `3 active links`).
   - Each row shows: resource type icon/badge (`Canvas` / `Note`), title (or `Deleted item` warning if orphaned), inline `View` / `Edit` access switch, `Copy`, `Open`, `Regenerate`, and `Revoke` buttons.
   - Clean empty state: "No active shared links. Share any canvas or note from its toolbar."

**Exit Criteria:**

- [ ] Owner can enable/switch/copy/regenerate/revoke shares directly from Canvas, Notes, and Settings.
- [ ] Settings accurately lists every currently active Canvas and Note share link.

### Stage 5: Tests and Verification

**Objective:** Verify security boundaries, permissions, build, lint, typecheck, and existing regression suite.

1. Create `tests/public-shares.test.ts` covering:
   - Token format validation (`shareTokenSchema`) and token entropy helper.
   - `upsertShareSchema` and `publicUpdateNoteSchema` validation.
   - `GET`/`PUT /api/shares` and `DELETE /api/shares/[id]` rejecting unauthenticated requests (`401`) and cross-origin mutations (`403`).
   - `POST /api/liveblocks-auth` rejecting invalid/missing tokens (`401`/`400`) and granting `READ_ACCESS` vs `FULL_ACCESS` appropriately when mocked.
   - `PUT /api/share/[token]` rejecting `"view"` links (`403`) and cross-origin requests (`403`).
2. Run verification commands:
   - `pnpm typecheck`
   - `pnpm lint`
   - `pnpm test`
   - `pnpm build`
   - `git diff --stat -- tests/` (confirm no existing test files modified).
3. Record results in a new numbered task report under `.agent-knowledge/dynamic/reports/tasks/`.

**Exit Criteria:**

- [ ] All automated checks pass with 0 errors.
- [ ] Manual 2-browser-context UAT checklist documented (authenticated owner browser + incognito guest browser).

---

## 3. Dependencies, Risks, and Rollback

### Dependencies

- PostgreSQL connection (`DATABASE_URL`) for `taskry_shares`.
- `LIVEBLOCKS_SECRET_KEY` (already configured locally; needed in production for real-time shared canvas).

### Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Public `PUT` overwrites owner edits to other notes/tasks | High (data loss) | Always patch a single note via `mutateTaskryDocument` OCC retry loop; never accept full `TaskryDocument` from public endpoint. |
| Share token leaked or shared unintentionally | Medium/High | Use 24-byte `crypto.randomBytes` base64url token, default private, instant revoke & token regeneration in both toolbar and Settings. |
| View-only visitor bypasses UI to edit canvas via Liveblocks | High | Issue Liveblocks `READ_ACCESS` (not `FULL_ACCESS`) for `view` tokens and reject `PUT /api/share/[token]` with `403`. |
| Guest traffic exhausts Liveblocks Free quota (3,000 collab min/mo, 10 conn/room) | Medium | Keep existing auto-`leave()` on hidden tabs; note quota limit clearly in Share UI/docs. |
| Public share pages accidentally cached or redirected to `/login` | Medium | Place `/share/*` outside `(workspace)` with `dynamic = "force-dynamic"` and `NO_STORE_HEADERS` on APIs. |

### Rollback or Recovery

- Because `taskry_shares` is an isolated new table and `taskry_state` / `taskry_canvases` schemas remain unchanged, rollback is simply reverting the branch/release commit. Dropping `taskry_shares` immediately removes all public access without affecting owner data.

---

## 4. Verification and Acceptance Criteria

| Check | Method | Acceptance Criteria |
| --- | --- | --- |
| Owner routes protected | `tests/public-shares.test.ts` + inspection | `/api/shares*` returns `401` without session cookie when auth enabled. |
| Public data isolation | Route inspection + test | `/api/share/[token]` returns only the single targeted canvas or note. |
| Permission enforcement | `tests/public-shares.test.ts` | `view` share token returns `403` on `PUT /api/share/[token]` and receives `READ_ACCESS` on Liveblocks. |
| Active links visibility | Manual UI check / Settings | Settings displays all active Canvas & Note share links with working copy, switch, regenerate, and revoke controls. |
| Static & unit suite | `pnpm typecheck && pnpm lint && pnpm test && pnpm build` | All commands exit `0` with no errors and no regressions in existing tests. |

---

## 5. Completion and Handoff

- [ ] All staged exit criteria and acceptance criteria are met.
- [ ] Relevant living documentation, ADRs, and specifications are updated or linked.
- [ ] The task report records actual changes and verification results.

Next step: Wait for user confirmation to begin Stage 1 on a new `feature/public-share-links` branch created from `develop`.
