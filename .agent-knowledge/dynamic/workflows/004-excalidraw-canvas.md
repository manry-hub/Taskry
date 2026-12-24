# Implementation Workflow 004: Excalidraw Canvas Page

**Status:** `COMPLETE`  
**Target Outcome:** Add a dedicated `Canvas` view inside Taskry powered by `@excalidraw/excalidraw`, adapting the battle-tested autosave, theme-sync, SSR-safety, and payload-guard patterns from `/home/ughway/Debiancode/Myprojects/worksblue/`, tailored to Taskry's single-user local-first + PostgreSQL sync architecture.  
**Owner:** TBD  
**References:**

- Template: `.agent-knowledge/static/templates/WORKFLOW-TEMPLATE.md`
- Reference implementation (`worksblue`):
  - `/home/ughway/Debiancode/Myprojects/worksblue/src/app/w/[workspaceId]/board/board-canvas.tsx`
  - `/home/ughway/Debiancode/Myprojects/worksblue/src/app/w/[workspaceId]/board/page.tsx`
  - `/home/ughway/Debiancode/Myprojects/worksblue/src/app/api/workspaces/[workspaceId]/board/route.ts`
  - `/home/ughway/Debiancode/Myprojects/worksblue/package.json` (`@excalidraw/excalidraw: ^0.18.1`)
- Taskry integration points:
  - `src/components/layout/taskry-workspace.tsx` (`WorkspaceView`, `navItems`, `renderMainContent`)
  - `src/lib/db/postgres.ts` & `src/lib/db/indexed-db.ts`
  - `src/lib/validations/taskry.ts` & `src/types/taskry.ts`
  - `src/providers/theme-provider.tsx` (`next-themes` already configured)

---

## 1. Objective and Scope

### Objective

Provide a fast, full-height freeform whiteboard (`Canvas`) inside Taskry where the user can sketch architecture diagrams, wireframes, and notes using Excalidraw with reliable autosave, dark/light theme synchronization, and safe persistence that does not bloat normal task/note sync payloads.

### In Scope

- Add `@excalidraw/excalidraw` as a client-only dynamically imported dependency (`ssr: false`).
- Add a `Canvas` entry in Taskry's sidebar navigation (`WorkspaceView`).
- Reuse proven `worksblue` Excalidraw patterns:
  - Live scene held in `useRef` (avoiding re-renders on every pointer move).
  - Dirty detection using `getSceneVersion(elements)` + `backgroundSeededRef` (preventing phantom autosaves on initial empty load or selection moves).
  - Debounced autosave (`1500 ms`), `Ctrl/Cmd+S` immediate save, and `beforeunload` warning when dirty/saving.
  - `theme={resolvedTheme === "dark" ? "dark" : "light"}` via `next-themes`.
  - Clear save-state indicator (`loading`, `saved`, `dirty`, `saving`, `error`) with `sonner` error toasts.
  - Payload size guard (`MAX_SCENE_BYTES`, default `5 MB`) returning HTTP `413` on oversized base64 images.
- Support multiple named canvases (or single default canvas — see Open Questions) with create, rename, and delete actions.
- Keep offline/local-first usability via IndexedDB and server persistence via PostgreSQL.
- Unit tests for validation, payload-size enforcement, and serialization helpers.

### Out of Scope

- Real-time multiplayer collaboration / WebSocket cursors.
- Workspace RBAC / multi-user viewer-only permissions (`worksblue` has `owner/admin/member/viewer`; Taskry is personal/single-user with existing API auth).
- Embedding interactive Excalidraw canvases inline inside Markdown Notes (potential follow-up).
- Mermaid diagram mode or Figma/Stitch import links (`worksblue` `sysdesign`/`uidesign`).

### Assumptions and Open Questions

- **Storage Architecture Decision (confirm before Stage 2):**
  - **Option A — Dedicated Storage (Recommended):** Separate PostgreSQL table `taskry_canvases` (via `/api/canvases` & `/api/canvases/[id]`) + separate IndexedDB object store. Keeps `/api/tasks` and `TaskryDocument` fast and small even when canvases contain embedded base64 images.
  - **Option B — Embedded in `TaskryDocument`:** Add optional `canvases?: Canvas[]` directly inside `TaskryDocument`. Simpler initially, but large scenes/images would slow down every task/note sync cycle and conflict merge.
- **Single vs. Multiple Canvases:** Confirm whether MVP should start with **one shared canvas** (simplest, matching `worksblue`'s `/board`) or **multiple named canvases** with a slim left file list (matching Taskry's new Notes File Explorer).
- **Bundle / Serwist Caching:** `@excalidraw/excalidraw` is large; confirm loading its CSS/JS only inside the lazy-loaded Canvas chunk (not globally in `src/app/layout.tsx`) to avoid slowing down the My Week/Notes initial bundle.

---

## 2. Staged Execution Plan

### Stage 1: Dependency Setup & SSR/CSS Spike

**Objective:** Verify `@excalidraw/excalidraw` installs, compiles cleanly under Next.js 16 + Turbopack + React 19, and renders client-only without SSR errors.

1. Confirm current git branch and create `feature/excalidraw-canvas` from `develop` (never develop directly on `main`/`develop`).
2. Inspect `package.json` compatibility with React `19.2.4` and install `@excalidraw/excalidraw`.
3. Import `@excalidraw/excalidraw/index.css` scoped to the dynamic Canvas component chunk (fallback to `src/app/layout.tsx` only if Turbopack requires global CSS ordering).
4. Run a minimal smoke check with `next build` to verify no `window is not defined` or CSS bundler failures.

**Exit Criteria:**

- [ ] `@excalidraw/excalidraw` installs cleanly with zero peer-dependency breakage.
- [ ] Dynamic `ssr: false` wrapper builds cleanly with `pnpm typecheck && pnpm build`.

### Stage 2: Data Model, Validation & Storage Layer

**Objective:** Persist Excalidraw scenes (`elements`, `appState`, `files`) reliably with strict validation and payload-size protection.

1. Define TypeScript types (`CanvasScene`, `CanvasRecord`, `CanvasSummary`) in `src/types/taskry.ts` (or `src/types/canvas.ts`).
2. Add Zod schemas in `src/lib/validations/canvas.ts`:
   - `elements`: array (validated non-null array)
   - `appState`: record/object (optional, defaults to `{}`)
   - `files`: record/object (optional, defaults to `{}`)
   - `title`: trimmed string (`1..200` chars)
3. Implement storage & API (assuming **Option A — Dedicated Storage**):
   - PostgreSQL table / helpers in `src/lib/db/canvas.ts` (reuse `src/lib/db/postgres.ts` pool and `src/lib/db/api-auth.ts`).
   - API routes:
     - `src/app/api/canvases/route.ts` (`GET` list summaries, `POST` create canvas)
     - `src/app/api/canvases/[id]/route.ts` (`GET` full scene, `PUT` upsert scene with `MAX_SCENE_BYTES = 5 MB` guard returning `413`, `DELETE` remove canvas)
   - IndexedDB local cache helper for offline continuity and instant load before network refresh.
4. Keep existing `/api/tasks` and `TaskryDocument` untouched.

**Exit Criteria:**

- [ ] CRUD API routes validate payloads, enforce `MAX_SCENE_BYTES`, and reuse existing auth/error helpers (`api-auth.ts`, `api-errors.ts`).
- [ ] Missing canvas returns empty scene or clean `404` without crashing client.

### Stage 3: Canvas Pure Helpers & Excalidraw Component

**Objective:** Build the client-side `CanvasEditor` adapting `worksblue`'s `board-canvas.tsx` patterns to Taskry's UI tokens and `lucide-react` icons.

1. Create `src/lib/canvas/scene-helpers.ts`:
   - `serializeScene(elements, appState, files)` wrapper using `serializeAsJSON(..., "local")`.
   - `estimateSceneBytes(json)` for client-side preflight warning before hitting `413`.
   - `formatSaveTime(date)` helper.
   - `shouldScheduleSave(...)` pure helper encapsulating `getSceneVersion` + `backgroundSeeded` logic so phantom empty saves never occur.
2. Create `src/components/canvas/canvas-editor.tsx` (`"use client"`):
   - Mount `<Excalidraw />` with `initialData` (including `collaborators: new Map()` and `scrollToContent: true`).
   - Sync `theme={resolvedTheme === "dark" ? "dark" : "light"}`.
   - Ref-based `onChange` handler with `1500 ms` debounced autosave, `Ctrl/Cmd+S` immediate save, and `beforeunload` warning when dirty/saving.
   - Minimal header bar matching Taskry's Notes header (`h-10`, border-b): editable title (if multi-canvas), `SaveIndicator` (`Saved HH:mm` / `Unsaved changes` / `Saving...` / `Save failed`), manual `Save` button, and optional delete action.
   - Fallback to IndexedDB cache when offline, retrying sync when back online.
3. Create `src/components/canvas/canvas-view.tsx` loading `canvas-editor.tsx` via `next/dynamic(..., { ssr: false })` with a clean loading skeleton.
   - If multi-canvas is chosen, reuse the compact `Explorer` sidebar aesthetic from `NotesView` (`rounded-lg border border-border`, `border-r`, thin scrollbar `.taskry-thin-scroll`).

**Exit Criteria:**

- [ ] No phantom autosave on initial open of an empty canvas.
- [ ] Clicking/selecting elements does not mark the canvas dirty.
- [ ] Drawing, moving, deleting, or pasting an image triggers debounced autosave and persists across page reloads.
- [ ] Theme toggle immediately updates Excalidraw between light and dark modes.

### Stage 4: Workspace Navigation Integration

**Objective:** Wire the new `Canvas` view into Taskry's main shell cleanly.

1. Extend `WorkspaceView` union in `src/components/layout/taskry-workspace.tsx` to include `"canvas"`.
2. Add `{ id: "canvas", label: "Canvas", icon: PenTool }` (or `Shapes` / `LayoutDashboard` from `lucide-react`) to `navItems`.
3. Render `<CanvasView />` inside `renderMainContent()` with full viewport height (`h-[calc(100vh-7.5rem)]`) and edge-to-edge inner canvas area.
4. Confirm mobile viewport usability (toolbar wraps or hides secondary copy cleanly, touch/pinch zoom works smoothly inside Excalidraw).

**Exit Criteria:**

- [ ] Clicking `Canvas` in sidebar opens the Excalidraw workspace with full usable height.
- [ ] Switching away to `My Week`, `Notes`, `Quiz`, or `Settings` and back preserves saved state.

### Stage 5: Testing, Verification & Documentation

**Objective:** Verify correctness, stability, and repository compliance before handoff.

1. Add unit tests in `tests/canvas-helpers.test.ts` (scene dirty detection, byte-size guard, validation schema, API route `400`/`413` handling).
2. Run in-session regression checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.
3. Verify existing test baselines stay intact via `git diff --stat -- tests/`.
4. Perform manual browser verification across desktop & mobile widths, light & dark themes, reload persistence, and `Ctrl/Cmd+S`.
5. Record numbered task report in `.agent-knowledge/dynamic/reports/tasks/` following `TASKS-TEMPLATE.md`.

**Exit Criteria:**

- [ ] All automated checks pass with exit code 0.
- [ ] Manual browser check verifies zero console errors, no phantom saves, and full persistence.
- [ ] Task report written and living docs updated if applicable.

---

## 3. Dependencies, Risks, and Mitigations

### Dependencies

- `@excalidraw/excalidraw` (reference: `^0.18.1` in `worksblue`)
- Existing `next-themes`, `sonner`, `lucide-react`, `zod`, `pg`
- User confirmation on Storage Option (A vs. B) and Single vs. Multi-canvas scope

### Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| React 19 / Next.js 16 Turbopack peer-dep or CSS import issue with `@excalidraw/excalidraw` | High | Validate in Stage 1 spike with `pnpm build` before building storage/UI. |
| Large base64 images inside `files` bloat DB rows or service worker precache | High | Use dedicated `taskry_canvases` storage (Option A), enforce `MAX_SCENE_BYTES = 5 MB` server-side (`413`) and warn client-side. |
| Serwist precache size warning grows further | Medium | Keep Excalidraw inside a lazy `dynamic(..., { ssr: false })` chunk and review `maximumFileSizeToCacheInBytes` if needed. |
| Excalidraw `onChange` fires on every pointer move causing lag or request storms | High | Store live scene in `useRef`, debounce autosave by `1500 ms`, compare `getSceneVersion(elements)` and `viewBackgroundColor` before marking dirty. |
| Phantom autosave on first visit to empty canvas | Medium | Adopt initial `viewBackgroundColor` via `backgroundSeededRef` pattern copied from `worksblue`. |
| Unsaved work lost on tab close | Medium | Register `beforeunload` warning when `saveState === "dirty" | "saving"` and wire `Ctrl/Cmd+S` immediate save. |

### Rollback or Recovery

- All work lives on `feature/excalidraw-canvas` branched from `develop`.
- Option A leaves `TaskryDocument`, `/api/tasks`, Notes, and Tasks completely untouched, so rolling back only requires removing the `Canvas` nav entry, new `src/components/canvas/` + `src/lib/canvas/` + `src/app/api/canvases/` files, and `@excalidraw/excalidraw` from `package.json`.

---

## 4. Verification and Acceptance Criteria

| Check | Method | Acceptance Criteria |
| --- | --- | --- |
| SSR & Turbopack bundle | `pnpm build` | Build succeeds with zero `window`/`document` SSR errors. |
| Type & lint hygiene | `pnpm typecheck && pnpm lint` | Zero TypeScript or ESLint errors. |
| Pure helper & API validation tests | `pnpm test` | New `tests/canvas-helpers.test.ts` passes alongside all existing tests untouched. |
| Phantom autosave prevention | Manual test | Opening an empty canvas stays `Saved` without triggering `PUT` until user draws or changes background. |
| Debounced autosave & `Ctrl/Cmd+S` | Manual test | Drawing triggers save after ~1.5 s; `Ctrl/Cmd+S` saves immediately; reloading restores scene intact. |
| Payload size limit | Unit / API test | Scene JSON > `5 MB` returns HTTP `413` with clear message. |
| Theme synchronization | Manual test | Switching light/dark mode updates Excalidraw canvas theme immediately. |
| Existing regression baseline | `git diff --stat -- tests/` | No existing test files modified or weakened. |

---

## 5. Completion and Handoff

- [ ] User approves Storage Option (Option A vs. B) and Canvas count (single vs. multiple).
- [ ] All staged exit criteria and acceptance criteria are met.
- [ ] Task report created in `.agent-knowledge/dynamic/reports/tasks/` summarizing changes and verification.
- [ ] Living docs / ADR updated if Option A adds a new database table.

**Next transition:** Confirm the two open questions in Section 1 (Option A vs. B storage, and single vs. multiple canvases), then proceed to **Stage 1: Dependency Setup & SSR/CSS Spike**.
