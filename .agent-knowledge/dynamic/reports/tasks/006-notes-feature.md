# 006 — Add Notes Page with Markdown Editor

Date: 2026-12-06

## Checklist

- [x] Add `Note` type and `noteSchema` (`notes: Note[]` with `.default([])` for legacy backward compatibility)
- [x] Extend `haveDocumentsEqualContent` and `reconcileDocuments` in `src/lib/sync/merge.ts` for notes sync and `409` conflict protection
- [x] Add `createNote`, `updateNote`, `deleteNote`, and `toggleNotePinned` to `useTaskry`
- [x] Build `NotesView` (`src/components/notes/notes-view.tsx`) with search, pin sorting, Markdown toolbar, full-width layout, always-on Split mode, and `.taskry-markdown` styled preview
- [x] Wire `Notes` navigation item into `TaskryWorkspace`
- [x] Verify `pnpm test` (22/22), `pnpm typecheck`, `pnpm lint`, `pnpm build`, and Playwright browser check

## Change Description

Added a dedicated `Notes` page accessible from the sidebar for viewing, searching, pinning, creating, editing, and deleting Markdown notes stored inside the canonical `TaskryDocument` (`notes[]`).

## Modified Files

- `src/types/taskry.ts`, `src/lib/validations/taskry.ts`, `src/lib/sync/merge.ts`, `src/hooks/use-taskry.ts` — edit
- `src/app/globals.css` — edit (`.taskry-markdown` typography, lists, code blocks, tables, blockquotes)
- `src/components/tasks/task-editor-dialog.tsx` — edit (apply `.taskry-markdown` to preview)
- `src/components/notes/notes-view.tsx` — add
- `src/components/layout/taskry-workspace.tsx` — edit
- `tests/notes.test.ts` — add
- `.agent-knowledge/dynamic/reports/tasks/006-notes-feature.md` — add

## Review

- Result: Notes feature and Markdown editor implemented and verified.
- Verification: `pnpm test` (22/22), `pnpm typecheck` (0), `pnpm lint` (0), `pnpm build` (succeeded), Playwright Notes check (`renderedHeading: true`, `searchMatched: true`, `0` console errors).
- Follow-up: Awaiting user authorization to commit, merge to `develop`, and push to `origin/develop`.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Tier 1 tests (`22/22`), typecheck, lint, build | Pass |
| 2 | Playwright E2E: Notes page, Markdown editor preview, and note search | Pass |
