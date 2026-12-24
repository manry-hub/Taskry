# 023 — Next.js App Router Pages Migration

Date: 2026-12-24

## Checklist

- [x] Create shared route group `src/app/(workspace)/layout.tsx` with centralized server-side auth check
- [x] Add dedicated routes: `/` (My Week), `/notes`, `/notes/[id]`, `/canvas`, `/canvas/[id]`, `/quiz`, `/settings`
- [x] Remove superseded `src/app/page.tsx`
- [x] Replace `useState` view switching in `TaskryWorkspace` with `usePathname()` and Next.js `<Link href="...">` (preserving Pomodoro timer & sync state across navigation)

## Change Description

Migrated Taskry from a single-route shell on `/` to proper Next.js App Router URLs (`/`, `/notes`, `/canvas`, `/quiz`, `/settings`) using a `(workspace)` route group. All authenticated routes share one server-side session check in `WorkspaceLayout`, and keeping `TaskryWorkspace` mounted inside the layout prevents Pomodoro/sync resets on client navigation.

## Files Added / Modified / Deleted

- `src/app/(workspace)/layout.tsx` (NEW) — centralized auth guard & persistent workspace shell
- `src/app/(workspace)/page.tsx` (NEW) — `/`
- `src/app/(workspace)/notes/page.tsx` (NEW) — `/notes`
- `src/app/(workspace)/notes/[id]/page.tsx` (NEW) — `/notes/[id]`
- `src/app/(workspace)/canvas/page.tsx` (NEW) — `/canvas`
- `src/app/(workspace)/canvas/[id]/page.tsx` (NEW) — `/canvas/[id]`
- `src/app/(workspace)/quiz/page.tsx` (NEW) — `/quiz`
- `src/app/(workspace)/settings/page.tsx` (NEW) — `/settings`
- `src/app/page.tsx` (DELETED) — replaced by `(workspace)/page.tsx`
- `src/components/layout/taskry-workspace.tsx` — derived active view & entity IDs from `usePathname()`, switched nav items to `<Link>`, synced selections via `useRouter`
- `src/components/notes/notes-view.tsx` — accepts controlled `selectedNoteId` & `onSelectNote`
- `src/components/canvas/canvas-view.tsx` — accepts controlled `selectedCanvasId` & `onSelectCanvas`

## Verification

- `pnpm build` — passed (routes `/`, `/notes`, `/canvas`, `/quiz`, `/settings`, `/login` all registered)
- `pnpm typecheck` — passed (0 errors)
- `pnpm lint` — passed (0 errors)
- `pnpm test` — passed (**23 files, 107 tests**)
