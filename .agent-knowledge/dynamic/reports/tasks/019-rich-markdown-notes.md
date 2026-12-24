# 019 — Rich Markdown Notes Upgrade

Date: 2026-12-24

## Checklist

- [x] Add `Write | Split | Preview` view mode switcher with `Ctrl/Cmd+Shift+M` shortcut
- [x] Add formatting toolbar (headings, bold, italic, strikethrough, code, links, lists, tasks, quote, callout, code block, table, toggle block, divider)
- [x] Add `spellCheck` toggle (default `false` to prevent red underlines on Indonesian/non-English notes)
- [x] Add `/` slash command menu and `[[` wiki-link note autocomplete with keyboard navigation
- [x] Add GitHub-style Callout rendering (`NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`)
- [x] Add portable `<details><summary>` toggle block rendering
- [x] Add collapsible Table of Contents heading outline panel with smooth jump navigation
- [x] Support `Tab` / `Shift+Tab` multi-line indentation
- [x] Add unit tests in `tests/notes-markdown.test.ts`

## Change Description

Upgraded the Notes workspace inspired by Orca's Rich Markdown Editor reference without adding heavy editor dependencies or changing the `Note` storage schema. All enhancements operate on standard portable Markdown.

## Modified Files

- `src/lib/utils/markdown-helpers.ts` — pure helpers for headings/TOC, slash commands, triggers, indentation, callouts, wiki links, and toggle blocks
- `src/components/notes/markdown-preview.tsx` — rich Markdown renderer with GitHub callouts, clickable wiki links, `<details>` toggles, and heading anchor IDs
- `src/components/notes/notes-slash-menu.tsx` — floating autocomplete menu for `/` slash commands and `[[` wiki links
- `src/components/notes/notes-toolbar.tsx` — formatting toolbar, `Write | Split | Preview` switcher, TOC toggle, and spell check toggle
- `src/components/notes/notes-toc-panel.tsx` — collapsible Table of Contents outline panel
- `src/components/notes/notes-view.tsx` — integrated rich editor workspace
- `src/app/globals.css` — styles for callouts, toggle blocks, and wiki links
- `tests/notes-markdown.test.ts` — unit tests for markdown helpers

## Review

- Result: Implemented on branch `feature/rich-markdown-notes` (branched from `develop`).
- Verification: `pnpm test` (19 files, 83 tests passed), `pnpm typecheck`, `pnpm lint`, and `pnpm build` verified in session.
- Follow-up: Live browser visual check recommended for slash menu, callouts, wiki links, and TOC scrolling.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Live browser check for Notes toolbar, slash menu, wiki links, callouts, toggles, and TOC | Not tested (no live browser run in this session; covered by unit tests, typecheck, lint, and build) |
