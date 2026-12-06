# 001 — Initialize Taskry Living Dev Documentation (New Project Mode)

Date: 2026-12-06

## Checklist

- [x] Verify New Project Mode from repository state (no application code or `package.json` present)
- [x] Inspect raw reference materials (`.reference/concept/weektodo-main`, `.reference/ui/orbit-template`) and `PR-TI.md`
- [x] Populate `PRD.md` from `PRD-TEMPLATE.md` with `PLANNING` status and explicit Open Questions
- [x] Populate `ARCHITECTURE.md`, `TECHNOLOGYSTACK.md`, and `DATABASE.md` from `SDD-TEMPLATE.md` (ISO/IEC/IEEE 42010 aligned)
- [x] Populate `AUTHENTICATION.md`, `AUTHORIZATION.md`, and `SECURITY.md` with non-duplicated trust-boundary controls
- [x] Record key architectural choices as numbered `PROPOSED` ADRs (`ADR-001` through `ADR-003`)
- [x] Verify immutable templates and non-doc files remain untouched

## Change Description

Initialized Taskry's living product and software design documentation under `.agent-knowledge/dynamic/docs/` in **New Project Mode** based on `PR-TI.md`, the concept/UI references, and user architectural confirmations (2026-12-06). Marked all specifications as `PLANNING`, recorded `pnpm` and `@serwist/next` (Serwist), documented `409` auto-merge + "Keep Local / Use Remote" collision prompt, documented auto-seeding of missing `data/tasks.json`, and retired app-level authentication (`ADR-002` superseded). Remaining Open Questions cover recurring task materialization, exact `priority`/`recurringRule` Zod fields, list deletion behavior, staging/production repo isolation, and CSP/security headers.

## Modified Files

- `.agent-knowledge/dynamic/docs/dev/PRD.md` — add
- `.agent-knowledge/dynamic/docs/dev/sdd/ARCHITECTURE.md` — add
- `.agent-knowledge/dynamic/docs/dev/sdd/TECHNOLOGYSTACK.md` — add
- `.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md` — add
- `.agent-knowledge/dynamic/docs/dev/sdd/AUTHENTICATION.md` — add
- `.agent-knowledge/dynamic/docs/dev/sdd/AUTHORIZATION.md` — add
- `.agent-knowledge/dynamic/docs/dev/sdd/SECURITY.md` — add
- `.agent-knowledge/dynamic/docs/notes/ADR-001-github-contents-api-json-storage.md` — add
- `.agent-knowledge/dynamic/docs/notes/ADR-002-single-password-httponly-session.md` — add
- `.agent-knowledge/dynamic/docs/notes/ADR-003-indexeddb-offline-queue-and-sha-occ.md` — add
- `.agent-knowledge/dynamic/reports/tasks/001-devdocs-setup-taskry.md` — add

## Review

- Result: Completed documentation initialization in New Project Mode with zero edits to immutable templates or source files.
- Verification: `git status -s` and `grep` placeholder scan passed with zero leftover template sample text.
- Follow-up: Resolve Open Questions in `PRD.md` and SDD documents before starting application implementation.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Documentation-only task; runtime application does not exist yet | Not tested (New Project Mode — no runtime code exists) |
