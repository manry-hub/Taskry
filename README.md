# Taskry

Single-user personal workspace built with **Next.js (App Router)**, **React 19**, **TypeScript**, and **PostgreSQL** (`pg`), with offline caching via **IndexedDB** and installable **PWA** support via **Serwist**.

## Features

- **Weekly Planner & Tasks** (`/`): Monday–Sunday (configurable) weekly board with custom lists, `@dnd-kit` drag-and-drop across days/weeks, priorities, time windows, subtasks, recurrence rules, auto-move to today, external links, Markdown descriptions, and task activity logs.
- **Markdown Notes** (`/notes`, `/notes/[id]`): Obsidian-style live-preview editor built with CodeMirror 6, folder tree, wiki-links (`[[Target|Alias]]`), callouts, tables, toggle blocks, slash commands, and table of contents.
- **Excalidraw Canvas** (`/canvas`, `/canvas/[id]`): Persistent whiteboard/diagramming canvases stored in PostgreSQL (`taskry_canvases`) with a 5 MB scene size guard.
- **Decision Quiz** (`/quiz`): Role- and theme-based situational/engineering/leadership decision practice with history and feedback recaps.
- **Pomodoro Timer & Settings** (`/settings`): Configurable focus/break durations, theme (`system`/`light`/`dark`), week start, time format, and column layout preferences.
- **REST API v1** (`/api/v1/*`): Programmatic CRUD for tasks and notes protected by optional bearer token (`TASKRY_API_KEY`).
- **Security Hardening**: Single-user `HttpOnly` signed session cookie auth, fail-closed production defaults, strict PostgreSQL TLS verification (`rejectUnauthorized: true`), CSRF `Origin` validation, rate-limited login, 5 MB payload caps, and security headers (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router + Turbopack), React `19.2.4`, TypeScript `5`
- **Styling & UI:** Tailwind CSS v4, Radix UI, Lucide React, Sonner, `next-themes`
- **Editors & Canvas:** CodeMirror 6, `react-markdown` + `remark-gfm`, `@excalidraw/excalidraw`
- **Storage & Sync:** PostgreSQL (`pg`), IndexedDB (offline queue/cache), Zod v4 validation
- **PWA:** `serwist` + `@serwist/turbopack`
- **Testing & Lint:** Vitest `5.1.2`, ESLint `9` + `eslint-config-next`

## Getting Started

### Prerequisites

- Node.js 20+ (tested on Node 24)
- `pnpm` (v12+)
- PostgreSQL database (local or managed)

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required in Prod | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | **Yes** | Server-only PostgreSQL connection string. |
| `TASKRY_APP_PASSWORD` | **Yes** (unless open mode) | Single-user login password protecting UI, `/api/tasks`, and `/api/canvases*`. |
| `TASKRY_SESSION_SECRET` | **Yes** (32+ chars) | Secret key for signing `HttpOnly` `taskry_session` cookies. |
| `TASKRY_API_KEY` | **Yes** (unless open mode) | Bearer token protecting `/api/v1/*`. |
| `KEEPALIVE_SECRET` | **Yes** (unless open mode) | Bearer token protecting `GET /api/health` (fallback: `CRON_SECRET`). |
| `DATABASE_SSL_CA` | Optional | PEM CA certificate for PostgreSQL hosts using private/self-signed CAs. |
| `TASKRY_ALLOW_OPEN_ACCESS` | Optional | Set to `true` **only** to intentionally allow unauthenticated access in production. |

Generate strong secrets locally (never commit `.env`):

```bash
echo "TASKRY_SESSION_SECRET=$(openssl rand -base64 32)"
echo "TASKRY_API_KEY=$(openssl rand -base64 32)"
```

> **Note:** Outside production (`NODE_ENV !== "production"`), unset auth variables default to open local access. In production, unset secrets **fail closed** (`401` / redirect to `/login`) unless `TASKRY_ALLOW_OPEN_ACCESS=true`.

### 3. Run Locally

```bash
pnpm dev
```

Open `http://localhost:3000`. Database tables (`taskry_state` and `taskry_canvases`) are created automatically on first request.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start Next.js dev server |
| `pnpm build` | Build production bundle (Turbopack + Serwist SW) |
| `pnpm start` | Start production server |
| `pnpm test` | Run Vitest unit & API integration tests |
| `pnpm typecheck` | Run `tsc --noEmit` |
| `pnpm lint` | Run ESLint |

## API Routes Overview

| Route | Auth | Description |
| --- | --- | --- |
| `POST /api/auth/login` | Same-origin + rate limit | Authenticate and issue `taskry_session` cookie (7-day TTL) |
| `POST /api/auth/logout` | Same-origin | Clear `taskry_session` cookie |
| `GET /api/auth/status` | Public | Report `{ authEnabled, authenticated }` |
| `GET /api/health` | `KEEPALIVE_SECRET` bearer | Read-only PostgreSQL keep-alive check |
| `GET, PUT /api/tasks` | Session cookie (+ CSRF) | Read/update canonical `TaskryDocument` with OCC `sha` (5 MB cap) |
| `GET, POST /api/canvases` | Session cookie (+ CSRF) | List/create Excalidraw canvases (`409` on duplicate ID) |
| `GET, PUT, DELETE /api/canvases/[id]` | Session cookie (+ CSRF) | Read/update/delete a single canvas (5 MB scene cap) |
| `GET, POST /api/v1/tasks` | `TASKRY_API_KEY` bearer | List/create tasks |
| `GET, PATCH, DELETE /api/v1/tasks/[id]` | `TASKRY_API_KEY` bearer | Read/update/delete a task |
| `GET, POST /api/v1/notes` | `TASKRY_API_KEY` bearer | List/create notes |
| `GET, PATCH, DELETE /api/v1/notes/[id]` | `TASKRY_API_KEY` bearer | Read/update/delete a note |

## Deployment Notes

- Set all required production environment variables in your hosting provider (`DATABASE_URL`, `TASKRY_APP_PASSWORD`, `TASKRY_SESSION_SECRET` with 32+ chars, `TASKRY_API_KEY`, `KEEPALIVE_SECRET`).
- If using a managed PostgreSQL instance with a self-signed or private CA (e.g., Aiven), set `DATABASE_SSL_CA` to the provider's CA PEM.
- Optional daily keep-alive workflow is configured in `.github/workflows/daily-db-keepalive.yml` (requires repository variable `TASKRY_APP_URL` and secret `KEEPALIVE_SECRET`).

## Living Documentation

Architectural decisions, SDDs, and task reports live under `.agent-knowledge/dynamic/`:
- [Living Documentation Index](.agent-knowledge/dynamic/docs/README.md)
- [Security Plan](.agent-knowledge/dynamic/docs/dev/sdd/SECURITY.md)
- [Authentication Plan](.agent-knowledge/dynamic/docs/dev/sdd/AUTHENTICATION.md)
- [Database Plan](.agent-knowledge/dynamic/docs/dev/sdd/DATABASE.md)
- [Technology Stack](.agent-knowledge/dynamic/docs/dev/sdd/TECHNOLOGYSTACK.md)
