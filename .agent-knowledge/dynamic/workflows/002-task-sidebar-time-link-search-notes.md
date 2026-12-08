# Implementation Workflow 002: Desktop Push Sidebar, Time Picker, Task Links, Global Search & Notes Cleanup

> **DO NOT MODIFY THIS FILE WHEN CREATING A WORKFLOW.** Copy its structure to `.agent-knowledge/dynamic/workflows/{incremental-number}-{workflow-summary}.md`, then complete it using verified project context.

**Status:** `COMPLETE`  
**Target Outcome:** Deliver five UX and feature upgrades: (1) right-side push editor sidebar on desktop instead of a blocking modal, (2) improved optional `startTime`/`endTime` picker UI and card display, (3) `link` URL field on tasks with a direct external-link icon on cards, (4) global task search with dropdown results directly in the search bar, and (5) removal of the Markdown formatting toolbar in Notes.  
**Owner:** Primary Implementation Session  
**References:**

- [taskry-workspace.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/layout/taskry-workspace.tsx)
- [task-editor-dialog.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/tasks/task-editor-dialog.tsx)
- [task-card.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/tasks/task-card.tsx)
- [notes-view.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/src/components/notes/notes-view.tsx)
- [taskry.ts](file:///home/ughway/Debiancode/Myprojects/Taskry/src/lib/validations/taskry.ts)

---

## 1. Objective and Scope

### Objective

Upgrade daily task editing, scheduling, navigation, and note-taking ergonomics without breaking existing PostgreSQL JSONB persistence, optimistic concurrency (`version`), mobile responsiveness, or drag-and-drop behavior.

### In Scope

- **Desktop Push Edit Sidebar:** Render task editing as a right-side push panel (`<aside>`) beside `<main>` on desktop (`md+`) with no backdrop overlay, while retaining modal `<Dialog>` on mobile (`< md`).
- **Flexible Optional Time Picker & Card Display:** Replace plain manual text/native time inputs with a structured, optional time selector (`startTime` and `endTime` independently optional, quick 30-min presets + custom time + clear button, respecting `12h`/`24h` `timeFormat`) and display `startTime`, `endTime`, or both on `TaskCard`.
- **Task `link` Field & Card Action:** Add optional `link` (`http://` / `https://`) to `Task` type, Zod schema (`default(null)` for backward compatibility with existing PostgreSQL rows), editor form, and a direct `ExternalLink` icon button on `TaskCard`.
- **Global Search Bar Dropdown:** Search across all `document.tasks` globally (regardless of active week), render matching tasks in a dismissable dropdown under the search bar with date & completion status, and jump `weekAnchor` + open the task on click.
- **Notes Markdown Toolbar Removal:** Remove the `Bold`, `Italic`, and `List` formatting toolbar buttons (and any now-unused helper/imports) from `NotesView`.

### Out of Scope

- Changing PostgreSQL table schema (`taskry_state` stores `document JSONB`; new `Task.link` field defaults cleanly via Zod).
- Adding server-side full-text search endpoints (all tasks live in client memory / `document.tasks`).

### Assumptions and Open Questions

- **Backward compatibility:** Existing tasks in PostgreSQL do not have `link`; `taskSchema` must use `.nullable().default(null)` so existing documents validate cleanly without data migration.
- **URL safety:** Only `http:` and `https:` URLs are rendered as clickable `<a target="_blank" rel="noopener noreferrer">` links on `TaskCard` to prevent `javascript:` XSS.

---

## 2. Staged Execution Plan

### Stage 1: Schema, Types & Time/URL Helpers

**Objective:** Extend `Task` with optional `link` and provide reusable time-slot / safe-URL helpers.

1. Add `link: string | null` to `Task` in `src/types/taskry.ts`, `taskSchema` in `src/lib/validations/taskry.ts` (`.nullable().default(null)`), and `applyCreateTask` in `src/lib/utils/document-mutations.ts`.
2. Add safe URL normalization (`sanitizeExternalUrl`) and 12h/24h time-slot generation helpers in `src/lib/utils/settings-effects.ts` (or a small helper module).
3. Add/update unit tests in `tests/schemas.test.ts` and `tests/settings-behavior.test.ts` for `Task.link` defaulting and time formatting.

**Exit Criteria:**

- [ ] Existing `TaskryDocument` fixtures without `link` parse with `link: null`.
- [ ] Unsafe schemes (`javascript:`) are rejected by `sanitizeExternalUrl`.

### Stage 2: Flexible Time Picker, Link Input & Desktop Push Sidebar

**Objective:** Upgrade task editing UX on desktop and mobile and display time/link on `TaskCard`.

1. Create a reusable `TimePickerField` component (`src/components/tasks/time-picker-field.tsx`) with quick slot dropdown (e.g., 00:00–23:30 in 30-min steps formatted in `12h`/`24h`), custom time adjustment, and clear (`X`) button so `startTime` and `endTime` remain flexibly optional.
2. Refactor `src/components/tasks/task-editor-dialog.tsx` into a shared form component (`TaskEditorContent` / `TaskEditorPanel`) that:
   - Renders inside a right-hand push `<aside>` beside `<main>` on `md+` screens (no backdrop, board shifts cleanly).
   - Renders inside `<Dialog>` on `< md` mobile screens.
   - Includes the new `TimePickerField` for `startTime`/`endTime` and `Link (URL)` input.
3. Update `src/components/tasks/task-card.tsx` to:
   - Render `startTime` and/or `endTime` cleanly (including when only `endTime` is set).
   - Render a direct `ExternalLink` anchor/button when `sanitizeExternalUrl(task.link)` is valid (`stopPropagation` so it opens the link without opening the editor).

**Exit Criteria:**

- [ ] On desktop (`md+`), clicking a task opens the editor on the right without covering the weekly board.
- [ ] `startTime` and `endTime` can be set independently or cleared, and render accurately on `TaskCard`.
- [ ] Clicking the link icon on `TaskCard` opens the URL in a new tab directly.

### Stage 3: Global Search Dropdown & Notes Toolbar Removal

**Objective:** Make task search global with an inline dropdown and simplify the Notes editor.

1. Create `src/components/planner/header-search-box.tsx` using `useDismissablePopover`:
   - Filters all `document.tasks` globally (not just the active week).
   - Shows a clear (`X`) button when `query` is non-empty and renders a dropdown list of matching tasks (title, date badge, pending/completed indicator).
   - Clicking a result sets `weekAnchor` to `task.date` (if present), opens the task in the editor, and closes the dropdown.
2. Integrate `HeaderSearchBox` in `src/components/layout/taskry-workspace.tsx` and keep `WeeklyBoard` showing all tasks (or optionally highlighting/jumping without hiding non-matching weeks when cleared).
3. Remove the Markdown toolbar (`Bold`, `Italic`, `List` buttons and unused `applyMarkdown` helper) from `src/components/notes/notes-view.tsx`.

**Exit Criteria:**

- [ ] Searching for a task from another week shows it in the search dropdown and clicking it navigates to that week & opens the task.
- [ ] Markdown toolbar buttons are removed from `NotesView` while Edit/Preview still works.

---

## 3. Dependencies, Risks, and Rollback

### Dependencies

- Existing `useDismissablePopover` hook (`src/hooks/use-dismissable-popover.ts`).
- Existing `Dialog`, `Input`, `Button`, and Lucide icons (`ExternalLink`, `Clock`, `X`).

### Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Old PostgreSQL rows lack `Task.link` | Schema parse error on load | Use `z.string().max(2048).nullable().default(null)` in `taskSchema` |
| Desktop right sidebar squeezes 7-column weekly board | Narrow day columns on medium laptops | Use `overflow-x-auto` fallback when space is tight and `w-88 lg:w-96` collapsible panel |
| Untrusted URL in `task.link` | XSS via `javascript:` URI | Enforce `http:` / `https:` protocol check via `new URL()` before rendering `<a href>` |

### Rollback or Recovery

All changes are additive and backward-compatible in PostgreSQL `JSONB`; reverting the feature branch restores prior UI without database rollback.

---

## 4. Verification and Acceptance Criteria

| Check | Method | Acceptance Criteria |
| --- | --- | --- |
| Unit tests | `pnpm test` | All existing + new schema/helper tests pass (`0` failures) |
| Type safety | `pnpm typecheck` | `tsc --noEmit` exits `0` |
| Linting | `pnpm lint` | `eslint` exits `0` |
| Production build | `pnpm build` | Next.js production build + Serwist SW succeed |
| Live UI/E2E check | Browser / Playwright desktop & mobile | Right push sidebar on desktop, modal on mobile, flexible time picker, card link click, global search dropdown, and no Markdown toolbar in Notes |

---

## 5. Completion and Handoff

- [ ] All staged exit criteria and acceptance criteria are met.
- [ ] Relevant living documentation (`DATABASE.md` if schema field documented) is updated.
- [ ] A task report under `.agent-knowledge/dynamic/reports/tasks/` records actual changes and verification results.

Next transition: await user approval to begin Stage 1 on a new `feature/*` branch from `develop`.
