# ADR-002: Single-Password Authentication with Signed HttpOnly Session Cookie

**Status:** `SUPERSEDED` (App-level authentication omitted by user decision on `2026-12-06`)  
**Date:** `2026-12-06`  
**Decision Owners:** Taskry Architecture / Project Owner  
**Addressed Concerns:** Security, secret isolation, simplicity without a user database  
**Affected Views:** Security, Functional  
**Supersedes:** None  
**Superseded By:** None  

---

## Context

Taskry is initially a single-user personal application (`PR-TI.md` Section 7) running on stateless Vercel serverless functions without a database or Redis. All `/api/tasks` endpoints proxy a privileged `GITHUB_TOKEN` and must never be publicly accessible.

## Decision

**Omit app-level password authentication and session cookies for MVP** per user decision (`2026-12-06`). Keep `GITHUB_TOKEN` strictly server-side in Next.js Route Handlers, and rely on external edge access controls (e.g., Vercel Deployment Protection) or private deployment URLs if access restriction is needed.

## Considered Options

| Option | Summary | Decision |
| --- | --- | --- |
| No App-Level Auth (Open / External Edge Gate) | Zero login/cookie boilerplate; delegates access restriction to Vercel Deployment Protection if needed. | **Selected** by user decision (`2026-12-06`) |
| Env Password + Signed `HttpOnly` Cookie | Protects `/api/tasks` at app level without DB, but adds login UI and stateless rate-limiting complexity. | **Rejected / Superseded** by user decision |
| GitHub OAuth per user | Stronger multi-user identity, but unnecessary for single-owner MVP. | **Deferred** to post-MVP |
| Client-supplied GitHub PAT | Exposes privileged token in browser storage/network. | **Rejected** (violates security rules) |

## Consequences

### Positive

- Simpler MVP with zero login screens, cookie signing, or stateless rate-limiting logic.

### Negative or Trade-offs

- Anyone who discovers an unprotected Vercel deployment URL can call `GET/PUT /api/tasks` against `data/tasks.json`; mitigated only if Vercel Deployment Protection or network restriction is enabled.

### Follow-up

- Confirm whether Vercel Deployment Protection will be enabled on production/preview deployments.

## References

- [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md#L234-L251)
- [AUTHENTICATION.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/AUTHENTICATION.md)
- [SECURITY.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/sdd/SECURITY.md)
