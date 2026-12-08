# ADR-001: Use GitHub Contents API with Private JSON File as Canonical Storage

**Status:** `SUPERSEDED` (Superseded by [ADR-004](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-004-postgresql-jsonb-storage.md) on `2026-12-08`)  
**Date:** `2026-12-06`  
**Decision Owners:** Taskry Architecture / Project Owner  
**Addressed Concerns:** Zero database ops, privacy, data portability, low hosting cost  
**Affected Views:** Context / Functional, Information, Deployment  
**Supersedes:** None  
**Superseded By:** [ADR-004](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-004-postgresql-jsonb-storage.md)  

---

## Context

Taskry is specified in [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md#L43-L69) as a privacy-focused, single-user weekly planner deployed on Vercel without a conventional database (no PostgreSQL, MySQL, MongoDB, Redis, or Prisma). It still requires cross-device persistence and versioned history.

## Decision

Store the entire application state in a single versioned JSON file (`GITHUB_DATA_FILE`, default `data/tasks.json`) inside a private GitHub repository, accessed exclusively through server-side Next.js Route Handlers using the GitHub Contents API and a server-only `GITHUB_TOKEN`.

## Considered Options

| Option | Summary | Decision |
| --- | --- | --- |
| GitHub Contents API + Private JSON | Zero DB infrastructure, built-in Git commit history, native file SHA for OCC, easy Vercel deploy. | **Proposed / Selected** per `PR-TI.md` |
| Managed SQL/NoSQL DB (Postgres/Supabase) | Strong query/concurrency semantics, but violates zero-DB constraint and adds ops/vendor lock-in. | **Rejected** by product philosophy |
| Browser-only LocalStorage / IndexedDB | Zero backend, but fails cross-device synchronization requirement. | **Rejected** (used only as offline cache) |

## Consequences

### Positive

- Zero database provisioning, migrations, or ongoing DB hosting costs.
- Full user data ownership in human-readable JSON with automatic Git commit audit history.

### Negative or Trade-offs

- GitHub Contents API has a ~1 MB file ceiling and rate limits; large multi-year task histories will eventually require archival/pruning or migrating to the Git Data API.
- Coarse-grained whole-document writes require debouncing and SHA-based optimistic concurrency control (`ADR-003`).

### Follow-up

- Define initial `data/tasks.json` bootstrap behavior when the file does not yet exist.
- Monitor document size during implementation and document archival thresholds if needed.

## References

- [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md#L43-L69)
- [ARCHITECTURE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/ARCHITECTURE.md)
- [DATABASE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md)
