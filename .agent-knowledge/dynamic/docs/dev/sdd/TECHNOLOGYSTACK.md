# Technology Stack — Taskry

> **Status:** `PLANNING` — New Project Mode. No `package.json` or lockfile exists yet in the repository root. Technology selections below come from [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md#L24-L42); exact package versions remain an **Open Question** until Next.js initialization (note: [`.reference/ui/orbit-template/package.json`](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/ui/orbit-template/package.json) uses Next.js 16.2.10 / React 19.2.4 / Tailwind v4 / Zod v4 as a separate UI reference, not yet adopted as Taskry's lockfile).
> **Purpose:** Canonical list of planned technologies, versions, and their roles in the system.

| Layer | Technology | Version | Role |
| --- | --- | --- | --- |
| Framework (Fullstack) | Next.js (App Router) | `TBD (compatible stable)` | SSR/app shell, protected `/api/*` Route Handlers (BFF), Vercel deployment target |
| Language | TypeScript (strict mode) | `TBD (compatible stable)` | End-to-end static type safety across UI, sync engine, and API routes |
| Styling | Tailwind CSS | `TBD (compatible stable)` | Utility-first responsive styling and light/dark theming |
| UI Components | shadcn/ui + Lucide React | `TBD (compatible stable)` | Accessible UI primitives and minimalist iconography |
| Drag & Drop | dnd-kit | `TBD (compatible stable)` | Accessible task reordering and cross-day drag-and-drop on weekly board |
| Validation | Zod | `TBD (compatible stable)` | Runtime schema validation for JSON documents, API payloads, and manual JSON import |
| Primary Storage | GitHub Contents API | REST v3 | Canonical versioned `tasks.json` persistence in a private GitHub repository with SHA OCC |
| Offline Cache & Queue | IndexedDB | Browser Standard API | Client-side offline task cache, last-known SHA store, and pending sync queue |
| Package Manager | pnpm | `TBD (compatible stable)` | Deterministic dependency installation and workspace scripts |
| PWA | Web App Manifest + `@serwist/next` (Serwist) | `TBD (compatible stable)` | Installable standalone app shell and static asset caching (excluding `/api/*`) |
| Hosting / Runtime | Vercel | Managed Platform | Serverless execution of Next.js Route Handlers, static CDN, server-side env secrets |

## Non-Applicable / Excluded Layers

- **Conventional Database (SQL/NoSQL):** Excluded by design (`PR-TI.md` Section 3). No PostgreSQL, MySQL, MongoDB, or Prisma.
- **Server-Side Cache / Queue (Redis, BullMQ):** Excluded by design; debouncing and offline queuing occur client-side with IndexedDB.

## Open Questions

1. **Exact package versions:** Will Taskry pin Next.js 16, React 19, Tailwind v4, and Zod v4 (matching `.reference/ui/orbit-template`) under `pnpm`?
2. **Markdown & date libraries:** Which lightweight Markdown renderer (e.g., `react-markdown`) and timezone-safe date utility (e.g., `date-fns`) will be selected for task descriptions and Monday-to-Sunday week math?
