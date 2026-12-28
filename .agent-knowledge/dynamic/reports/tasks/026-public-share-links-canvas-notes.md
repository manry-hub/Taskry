# Task Report 026: Public Share Links for Canvas and Notes (Phase 1)

**Date:** 2026-12-28  
**Branch:** `feature/public-share-links` (branched from `develop`)  
**Workflow:** `.agent-knowledge/dynamic/workflows/006-public-share-links-canvas-notes.md`  
**Status:** Complete (automated verification passed; manual 2-browser UAT pending)

---

## Summary of Changes

Implemented selective, revocable public share links for individual Excalidraw canvases and Markdown notes without introducing multi-user accounts or exposing private workspace data.

### Data & Validation Layer
- `src/types/share.ts` — `ShareResourceType`, `ShareAccess`, `ShareRecord`, and `ActiveShareItem`.
- `src/lib/validations/share.ts` — strict URL-safe `shareTokenSchema` (`^[A-Za-z0-9_-]{24,96}$`), `upsertShareSchema`, `publicUpdateNoteSchema`, and `publicUpdateCanvasSchema`.
- `src/lib/db/shares.ts` — lazy-initialized `taskry_shares` PostgreSQL table (`UNIQUE (resource_type, resource_id)`), 24-byte `base64url` token generator, `listActiveShares`, `getShareByResource`, `getShareByToken`, `upsertShare` (preserves token on `view` <-> `edit` switch unless `regenerate: true`), and `revokeShareById`. Does not modify `taskry_state` (`schemaVersion: 1`) or `taskry_canvases`.
- `src/lib/db/share-route-errors.ts` — shared error mapper for share routes.

### API Routes & Liveblocks Auth
- `src/app/api/shares/route.ts` — owner-authenticated `GET` (lists all active share links enriched with current canvas/note titles and orphan flags) and `PUT` (create/update/regenerate).
- `src/app/api/shares/[id]/route.ts` — owner-authenticated `DELETE` to revoke a share link immediately.
- `src/app/api/share/[token]/route.ts` — public token-gated `GET` (isolated single canvas or note only) and `PUT` (same-origin CSRF guard, rejects `view` links with `403`; patches single note atomically via existing `mutateTaskryDocument` OCC retry).
- `src/app/api/liveblocks-auth/route.ts` — extended to accept optional `shareToken` for unauthenticated canvas visitors; validates token matches `canvas:<id>` and grants `READ_ACCESS` (`view`) or `FULL_ACCESS` (`edit`) with `userInfo: { name: "Guest" }`.

### Public Pages & Owner UI
- `src/hooks/use-canvas-realtime.ts` — accepts optional `shareToken` and keys Liveblocks client cache by `shareToken ?? "__owner__"`.
- `src/app/share/canvas/[token]/page.tsx`, `src/components/share/shared-canvas-client.tsx`, `src/components/share/shared-canvas-surface.tsx` — standalone public canvas route outside `(workspace)` with `viewModeEnabled` enforcement, Liveblocks live sync/cursors, and no writes to owner IndexedDB.
- `src/app/share/notes/[token]/page.tsx`, `src/components/share/shared-note-client.tsx` — standalone public note route outside `(workspace)` with safe GFM `react-markdown` view-only rendering and `MarkdownLiveEditor` + debounced autosave in `edit` mode.
- `src/components/share/share-dialog.tsx` — reusable Share dialog (`Private` / `View` / `Edit`, Copy link, Open, Reset link) wired into `src/components/canvas/canvas-editor.tsx` and `src/components/notes/notes-view.tsx`.
- `src/components/settings/shared-links-section.tsx` — **Shared Links** panel mounted in `src/components/settings/settings-view.tsx` showing active count, resource type badge, title/missing-item warning, inline `View`/`Edit` switch, Copy, Open, Reset link, and Revoke actions.

### Tests
- `tests/public-shares.test.ts` — 9 new tests covering token entropy/format, Zod schemas, owner auth guards (`401`/`403`), public route guards (`404`/`403` on view-only and cross-origin), and Liveblocks mismatched room rejection (`403`).
- Existing test files untouched (`git diff --stat -- tests/` returned empty).

---

## Verification Results

| Check | Command | Result |
| --- | --- | --- |
| Typecheck | `pnpm typecheck` (`tsc --noEmit`) | Exit `0`, 0 errors |
| Lint | `pnpm lint` (`eslint`) | Exit `0`, 0 errors (2 pre-existing warnings in `login-form.tsx` and `taskry-workspace.tsx`) |
| Unit/Route Tests | `pnpm test` (`vitest run`) | Exit `0`, 25/25 files, 124/124 tests passed |
| Production Build | `pnpm build` (`next build`) | Exit `0`, Next.js 16.5.3 Turbopack + Serwist SW (193 precache entries) |
| Test Integrity | `git diff --stat -- tests/` | Empty (no existing assertions modified) |

## Not Tested (Manual UAT Pending)

- Live 2-browser check (owner authenticated browser vs incognito guest browser):
  - Enable `View` and `Edit` links from Canvas and Notes toolbars.
  - Verify `/share/canvas/[token]` and `/share/notes/[token]` load without `/login` redirect.
  - Verify `View` mode blocks editing/saving; `Edit` mode persists and syncs Liveblocks changes/cursors.
  - Verify Settings → **Shared Links** accurately lists active links, switches access, regenerates tokens, and revokes links (`404` immediately after revoke).
