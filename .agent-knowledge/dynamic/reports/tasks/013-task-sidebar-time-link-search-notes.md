# 013 — Desktop Push Sidebar, Time Picker, Task Links, Global Search & Notes Cleanup

Date: 2026-12-08

## Checklist

- [x] Render task editor as a right-hand push `<aside>` sidebar on desktop (`md+`) and modal `<Dialog>` on mobile (`< md`)
- [x] Replace manual time text inputs with flexible optional `TimePickerField` (15-min slots, clear button, `12h`/`24h`) and display start/end times on `TaskCard`
- [x] Add optional `link` URL field (`http://`/`https://` sanitized) on `Task` schema, editor, and clickable `ExternalLink` icon on `TaskCard`
- [x] Add global task search dropdown (`HeaderSearchBox`) across all dates with jump-to-task navigation
- [x] Remove Markdown formatting toolbar from `NotesView`

## Change Description

Implemented Workflow 002 across schema, task editing, task cards, global search, and Notes. On desktop, editing a task now slides open a right-side push sidebar beside `<main>` without blocking the weekly board, while mobile retains the modal dialog. Task scheduling now uses an optional `TimePickerField` for `startTime` and `endTime`, and tasks support an optional sanitized `link` URL with a direct external-link icon on `TaskCard`. The header search bar now searches globally across all tasks with an inline dropdown, and the Markdown formatting toolbar in `NotesView` has been removed.

## Modified Files

- `src/types/taskry.ts` — edit (added optional `link` to `Task`)
- `src/lib/validations/taskry.ts` — edit (added `link` with `.nullable().default(null)`)
- `src/lib/utils/document-mutations.ts` — edit (default `link: null` on task creation)
- `src/lib/utils/settings-effects.ts` — edit (added `sanitizeExternalUrl`, `getTimeSlotOptions`)
- `src/components/tasks/time-picker-field.tsx` — add
- `src/components/tasks/task-editor-dialog.tsx` — edit (desktop push sidebar + mobile dialog + `TimePickerField` + `link` input)
- `src/components/tasks/task-card.tsx` — edit (flexible time display + direct `ExternalLink` anchor)
- `src/components/planner/header-search-box.tsx` — add
- `src/components/layout/taskry-workspace.tsx` — edit (desktop push sidebar layout + `HeaderSearchBox`)
- `src/components/notes/notes-view.tsx` — edit (removed Markdown toolbar)
- `tests/settings-behavior.test.ts` — edit (added unit tests for `sanitizeExternalUrl` and `getTimeSlotOptions`)
- `.agent-knowledge/dynamic/workflows/002-task-sidebar-time-link-search-notes.md` — add/edit

## Review

- Result: Completed and verified.
- Verification:
  - `pnpm test`: 10 test files / 35 tests passed (`0` failures).
  - `pnpm typecheck`: passed (`0` errors).
  - `pnpm lint`: passed (`0` errors, `0` warnings).
  - `pnpm build`: Next.js production build succeeded.
- Follow-up: Commit and merge `feature/task-sidebar-time-link-search-notes` into `develop` / `main` when authorized by the user.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | `sanitizeExternalUrl` & `getTimeSlotOptions` unit tests | Pass |
| 2 | Full production build & TypeScript check | Pass |
