# ADR-004: Use PostgreSQL JSONB with Version-Based OCC as Canonical Storage

**Status:** `ACCEPTED` (Supersedes `ADR-001` by user decision on `2026-12-08`)  
**Date:** `2026-12-08`  
**Decision Owners:** Taskry Architecture / Project Owner  
**Addressed Concerns:** Zero Vercel rebuilds on data writes, atomic concurrency safety, scalability beyond 1 MB  
**Affected Views:** Context / Functional, Information, Deployment  
**Supersedes:** [ADR-001](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-001-github-contents-api-json-storage.md)  
**Superseded By:** None  

---

## Context

Storing `data/tasks.json` in the GitHub repository via GitHub Contents API (`ADR-001`) caused continuous Git commits on `main`, triggering unwanted Vercel production rebuilds on every task/note mutation, and imposed a 1 MB file ceiling and GitHub API rate limits.

## Decision

Use **PostgreSQL** (`DATABASE_URL` via `pg`) as Taskry's canonical server-side storage layer, storing the validated `schemaVersion: 1` `TaskryDocument` in a `taskry_state` table (`id TEXT PRIMARY KEY`, `version INTEGER`, `document JSONB`, `updated_at TIMESTAMPTZ`). Preserve the existing `/api/tasks` contract and client-side IndexedDB + `409` conflict reconciliation by mapping `version` to the `sha` field and enforcing atomic `WHERE id = 'default' AND version = $expectedVersion` updates.

## Considered Options

| Option | Summary | Decision |
| --- | --- | --- |
| PostgreSQL (`pg`) + `taskry_state` (`JSONB` + `version` OCC) | Zero Vercel rebuilds, atomic `409` OCC, no 1 MB ceiling, zero ORM build overhead, 100% compatible with existing client sync. | **Selected** (`2026-12-08`) |
| GitHub Contents API (`data/tasks.json`) | Zero DB provisioning, but triggers continuous Vercel rebuilds and hits 1 MB / rate limits. | **Superseded** |
| Full normalized ORM (Prisma / Drizzle) | Fine-grained SQL rows, but requires rewriting client sync/merge/offline queue and managing ORM migrations on Vercel. | **Deferred** (can evolve later if multi-user is added) |

## Consequences

### Positive

- Task, note, and settings mutations no longer trigger Git commits or Vercel rebuilds.
- Atomic SQL `UPDATE ... WHERE version = $3` eliminates race conditions and supports datasets well beyond 1 MB.

### Negative or Trade-offs

- Requires a managed PostgreSQL instance (`DATABASE_URL`) in local `.env` and Vercel environment variables.

### Follow-up

- Configure `DATABASE_URL` in Vercel Project Settings → Environment Variables.

## References

- [ARCHITECTURE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/ARCHITECTURE.md)
- [DATABASE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md)
- [TECHNOLOGYSTACK.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/TECHNOLOGYSTACK.md)
