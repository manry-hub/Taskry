# 020 — Obsidian-Style Live Preview Notes Editor

Date: 2026-12-24

## Checklist

- [x] Install CodeMirror 6 packages (`@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/lang-markdown`)
- [x] Build `livePreviewExtension` with inline Markdown rendering, cursor-reveal syntax, interactive checkboxes, GitHub callouts, fenced code blocks, horizontal rules, clickable `[[Wiki Links]]`, clickable safe external links, GFM table widgets, and collapsible `<details>` block widgets
- [x] Create `MarkdownLiveEditor` React wrapper with `forwardRef` imperative handle (`replaceRange`, `jumpToLine`, `focus`), dynamic spellcheck compartment, and slash/wiki caret coordinate tracking
- [x] Remove `Write | Split | Preview` switcher, `Ctrl/Cmd+Shift+M` mode shortcut, and formatting toolbar (`notes-toolbar.tsx`)
- [x] Remove obsolete `markdown-preview.tsx` component
- [x] Move TOC and spell check toggles into the minimal Notes header alongside Pin and Delete
- [x] Position `NotesSlashMenu` near the active caret
- [x] Add scoped Live Preview CSS styles in `src/app/globals.css` (light & dark themes)
- [x] Add pure helper unit tests in `tests/live-preview.test.ts`

## Change Description

Replaced the separate `Write / Split / Preview` panes and formatting toolbar in `NotesView` with a single unified **Obsidian-style Live Preview** editor powered by CodeMirror 6. `Note.content` remains 100% plain Markdown with zero API, database, or sync schema changes. Task descriptions in `task-editor-dialog.tsx` were intentionally left untouched.

## Modified / Added / Deleted Files

- `package.json`, `pnpm-lock.yaml` — added 5 `@codemirror/*` dependencies
- `src/lib/notes/live-preview-extension.ts` (NEW) — CM6 `StateField` Live Preview decorations, widgets, and pure helper functions
- `src/components/notes/markdown-live-editor.tsx` (NEW) — client-side CodeMirror 6 editor wrapper
- `src/components/notes/notes-view.tsx` — unified single-pane editor layout; moved TOC & spellcheck toggles to header
- `src/components/notes/notes-slash-menu.tsx` — added optional caret `position` prop
- `src/components/notes/notes-toolbar.tsx` (DELETED) — removed formatting toolbar and view-mode switcher
- `src/components/notes/markdown-preview.tsx` (DELETED) — no longer imported anywhere
- `src/app/globals.css` — added `.taskry-cm-editor` / `.cm-md-*` Live Preview styles
- `tests/live-preview.test.ts` (NEW) — 7 unit tests for Live Preview helper functions

## Review

- Branch: `feature/obsidian-live-preview-notes` (branched from `develop`).
- Verification: `pnpm typecheck`, `pnpm lint`, `pnpm test` (20 files, 93 tests passed), and `pnpm build` all exited 0.
- Known note: Serwist warned that a generated JS chunk (2.22 MB) exceeds default precache limit and won't be precached.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Pure helper tests for overlap detection, callout headers, URL sanitization, wiki links, checkboxes, GFM tables, and `<details>` blocks | Passed (`tests/live-preview.test.ts`, 7/7) |
| 2 | Live browser interactive check (cursor reveal, click-to-open links, slash popup coordinates, light/dark mode, mobile layout) | Not tested (no live browser run in this session) |
