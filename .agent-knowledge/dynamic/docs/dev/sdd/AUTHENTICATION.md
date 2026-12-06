# Authentication Plan — Taskry

> **Status:** `PLANNING` — New Project Mode. Human/app-level authentication is **NOT APPLICABLE** by user decision (2026-12-06), superseding `PR-TI.md` Section 7.
> **Purpose:** Human and service identities and credential lifecycle.

## 1. Identities

| Identity | Type | Credential Source | Scope |
| --- | --- | --- | --- |
| Primary Owner | Human (Single User) | None (app-level login omitted) | Direct access to Taskry UI and `/api/tasks` (optionally gated externally via Vercel Deployment Protection). |
| Taskry Server (GitHub Client) | Service Identity | `GITHUB_TOKEN` (server-side env var, GitHub PAT) | Authenticates server-to-GitHub Contents API requests for `GITHUB_OWNER/GITHUB_REPO`. Never exposed to the browser. |

---

## 2. Human Authentication Flow (Not Applicable)

App-level password login (`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session`, `TASKRY_ACCESS_PASSWORD`, and `TASKRY_SESSION_SECRET`) is **omitted** per user decision (2026-12-06). See [ADR-002](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/notes/ADR-002-single-password-httponly-session.md).

---

## 3. Service Credential Lifecycle

- **`GITHUB_TOKEN` Rotation:** Managed via Vercel environment variables and GitHub PAT settings; rotating the token requires updating Vercel env vars and redeploying/reloading serverless functions.
- **Public Exposure Tradeoff:** Because `/api/tasks` has no app-level session gate, anyone with the Vercel URL can read and write `data/tasks.json` unless Vercel Deployment Protection or network-level access control is enabled.
