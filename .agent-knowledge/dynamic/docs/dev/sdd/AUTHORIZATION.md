# Authorization Plan — Taskry

> **Status:** `PLANNING` — New Project Mode. App-level RBAC and session-gated authorization are **NOT APPLICABLE** by user decision (2026-12-06).
> **Purpose:** Access-control model, resource scope, integration permissions, and API enforcement.

## 1. Access-Control Model

**Multi-tenant RBAC / ABAC and app-level session gates are NOT APPLICABLE to Taskry MVP.** Per user decision (2026-12-06), Taskry runs without in-app login or session checks. Access restriction for a public Vercel URL, if desired, is delegated to external platform controls (e.g., Vercel Deployment Protection).

---

## 2. API Enforcement Matrix

| Endpoint | App-Level Auth | Permitted Action | Notes |
| --- | --- | --- | --- |
| `GET /api/tasks` | None (Open / External Edge Gate) | Read `GITHUB_DATA_FILE` + SHA from GitHub (auto-seed if missing) | No `GITHUB_TOKEN` returned to client |
| `PUT /api/tasks` | None (Open / External Edge Gate) | Validate Zod schema & commit update with SHA (`409` on mismatch) | Protected against invalid JSON via Zod |

---

## 3. Integration Permissions (GitHub PAT Scope)

`GITHUB_TOKEN` is a server-only credential and must follow least privilege:
- **Repository scope:** Restricted to the single private data repository (`GITHUB_OWNER/GITHUB_REPO`).
- **Permission scope:** Fine-grained PAT with **Contents: Read and write** only (no admin, workflow, or org-wide permissions).
