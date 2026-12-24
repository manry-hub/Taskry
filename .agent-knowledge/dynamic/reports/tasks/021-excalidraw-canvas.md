# 021 — Excalidraw Multi-Canvas Workspace

Date: 2026-12-24

## Checklist

- [x] Install `@excalidraw/excalidraw` (`0.18.1`)
- [x] Add `CanvasScene`, `CanvasSummary`, `CanvasRecord` types (`src/types/canvas.ts`)
- [x] Add Zod validation schemas & UTF-8 byte-size estimator (`src/lib/validations/canvas.ts`)
- [x] Add scene dirty-detection helpers (`src/lib/canvas/scene-helpers.ts`)
- [x] Add dedicated PostgreSQL table `taskry_canvases` + CRUD helpers (`src/lib/db/canvas.ts`)
- [x] Add separate offline IndexedDB cache `taskry_canvas_db` (`src/lib/db/canvas-indexed-db.ts`)
- [x] Add API routes `/api/canvases` (`GET`/`POST`) and `/api/canvases/[id]` (`GET`/`PUT`/`DELETE`) with `413` payload guard (`5 MB`)
- [x] Create `CanvasEditor` adapting `worksblue`'s ref-backed scene, `getSceneVersion`, `backgroundSeededRef`, `1500 ms` debounced autosave, `Ctrl/Cmd+S`, `beforeunload`, and `next-themes` sync
- [x] Create `CanvasView` with docked multi-canvas Explorer pane and dynamic `ssr: false` Excalidraw import
- [x] Wire `Canvas` tab into `TaskryWorkspace` sidebar navigation
- [x] Add unit tests in `tests/canvas-helpers.test.ts`

## Change Description

Implemented Workflow 004 using **Option A** (dedicated `taskry_canvases` PostgreSQL table + separate IndexedDB cache) and **multiple named canvases** with a docked Explorer sidebar matching the Notes File Explorer aesthetic. Normal `/api/tasks` and `TaskryDocument` sync payloads remain completely unaffected.

## Files Added / Modified

- `package.json`, `pnpm-lock.yaml` — added `@excalidraw/excalidraw` `0.18.1`
- `src/types/canvas.ts` (NEW)
- `src/lib/validations/canvas.ts` (NEW)
- `src/lib/canvas/scene-helpers.ts` (NEW)
- `src/lib/db/canvas.ts` (NEW)
- `src/lib/db/canvas-indexed-db.ts` (NEW)
- `src/app/api/canvases/route.ts` (NEW)
- `src/app/api/canvases/[id]/route.ts` (NEW)
- `src/components/canvas/canvas-editor.tsx` (NEW)
- `src/components/canvas/canvas-view.tsx` (NEW)
- `src/hooks/use-taskry.ts` — added `"canvas"` to `WorkspaceView`
- `src/components/layout/taskry-workspace.tsx` — added `Canvas` nav item and view rendering
- `tests/canvas-helpers.test.ts` (NEW) — 5 unit tests
- `.agent-knowledge/dynamic/workflows/004-excalidraw-canvas.md` — marked `COMPLETE`

## Verification

- `pnpm typecheck` — passed (0 errors)
- `pnpm lint` — passed (0 errors)
- `pnpm test` — passed (**22 files, 103 tests**)
- `pnpm build` — passed (Turbopack production build succeeded; `/api/canvases` and `/api/canvases/[id]` registered cleanly; Serwist precached 174 entries / 12236.73 KiB)

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Pure helper & validation tests (phantom save prevention, selection ignores, size guard, Zod schemas) | Passed (`tests/canvas-helpers.test.ts`, 5/5) |
| 2 | Live browser check (drawing, autosave to Postgres, reload persistence, `Ctrl/Cmd+S`, theme switch, multi-canvas switching, mobile layout) | Not tested (no live browser run in this session) |
