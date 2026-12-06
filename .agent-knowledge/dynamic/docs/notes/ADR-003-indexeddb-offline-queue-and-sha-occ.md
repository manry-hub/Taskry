# ADR-003: IndexedDB Offline Queue with SHA-Based Optimistic Concurrency Control

**Status:** `ACCEPTED` (Conflict strategy confirmed by user on `2026-12-06`)  
**Date:** `2026-12-06`  
**Decision Owners:** Taskry Architecture / Project Owner  
**Addressed Concerns:** Offline availability, data integrity, cross-device conflict safety  
**Affected Views:** Functional, Information  
**Supersedes:** None  
**Superseded By:** None  

---

## Context

Because Taskry stores the entire dataset in a single GitHub JSON file (`ADR-001`) and must support offline editing (`PR-TI.md` Section 6), concurrent edits from two devices or tabs—or replaying offline edits after a remote update—can cause silent overwrites if writes are not guarded.

## Decision

Use browser IndexedDB as the local document cache and persistent pending-operation queue, paired with debounced autosave and GitHub file SHA optimistic concurrency control (`PUT /api/tasks`). On HTTP `409 Conflict`, never blindly retry with a stale SHA; refetch the latest remote document and SHA, **auto-merge non-conflicting tasks by `id` + `updatedAt`**, and **prompt the user ("Keep Local / Use Remote")** whenever the same task was modified concurrently.

## Considered Options

| Option | Summary | Decision |
| --- | --- | --- |
| IndexedDB Cache/Queue + SHA OCC (`409` refetch) | Preserves offline edits across reloads, prevents silent remote overwrites, works without Background Sync API. | **Proposed / Selected** per `PR-TI.md` |
| Blind last-write-wins (fetch latest SHA and overwrite) | Simpler, but silently destroys edits made on another device. | **Rejected** |
| Service Worker Background Sync API only | Unsupported in several browsers (e.g., Safari/iOS PWA constraints). | **Rejected** as sole mechanism |

## Consequences

### Positive

- Zero data loss during offline periods or browser restarts.
- Explicit protection against silent overwrites across multiple authenticated devices.

### Negative or Trade-offs

- Requires designing and testing a deterministic conflict-reconciliation UX when `409` occurs.
- Local IndexedDB data on shared devices requires clear logout/cleanup policy.

### Follow-up

- Implement deterministic `id` + `updatedAt` merge and the "Keep Local / Use Remote" collision modal in the sync engine.

## References

- [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md#L190-L233)
- [ARCHITECTURE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/ARCHITECTURE.md)
- [DATABASE.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md)
