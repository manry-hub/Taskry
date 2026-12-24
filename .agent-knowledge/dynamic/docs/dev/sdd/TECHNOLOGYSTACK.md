# Technology Stack — Taskry

> **Status:** `IMPLEMENTED` — Updated 2026-12-25 from `package.json` and `pnpm-workspace.yaml`.
> **Purpose:** Canonical list of technologies, declared versions, and their roles in Taskry.

| Layer | Technology | Version | Role |
| --- | --- | --- | --- |
| Framework (Fullstack) | Next.js (App Router + Turbopack) | `^16.5.3` | SSR/workspace routes, `/api/*` Route Handlers (BFF), security headers |
| UI Runtime | React / React DOM | `19.2.4` | Interactive client/server component rendering |
| Language | TypeScript (strict mode) | `^5` | End-to-end static type safety |
| Styling | Tailwind CSS + `class-variance-authority` + `tailwind-merge` + `clsx` | Tailwind `^4` | Utility-first styling, design tokens, light/dark theme (`next-themes`) |
| UI Primitives | Radix UI (`radix-ui`) + Lucide React + Sonner | `^1.6.1` / `^1.23.0` / `^2.0.7` | Accessible dialogs/switches/sliders, icons, toast notifications |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | `^6.3.1` / `^10.0.0` | Reordering and cross-week/day drag-and-drop |
| Notes Editor | CodeMirror 6 (`@codemirror/*`) | `^6.44.4` (view) | Obsidian-style live-preview Markdown editor |
| Markdown Preview | `react-markdown` + `remark-gfm` | `^10.1.0` / `^4.0.1` | Safe GFM rendering for task descriptions (no `rehypeRaw`) |
| Canvas | `@excalidraw/excalidraw` | `^0.18.1` | Whiteboard/diagram canvases persisted in PostgreSQL |
| Validation | Zod | `^4.4.3` | Runtime schema validation for documents, REST APIs, canvases, and login |
| Primary Storage | PostgreSQL (`pg`) | `^8.23.1` | `taskry_state` (`JSONB` + `version` OCC) and `taskry_canvases` tables |
| Offline Cache & Queue | Browser IndexedDB | Web Standard API | Local cache, last-known `sha`, and offline pending queue |
| PWA / Service Worker | `serwist` + `@serwist/turbopack` + `esbuild` | `^9.6.0` / `^0.28.2` | Installable app manifest and static precaching |
| Testing | Vitest + `@vitejs/plugin-react` | `^5.1.2` / `^4.3.4` | Unit & API route integration tests (`23` files, `107` tests) |
| Linting | ESLint + `eslint-config-next` | `^9` / `^16.5.3` | Static lint checks |
| Package Manager | pnpm | `v12.6.0` | Deterministic installs, lockfile, and transitive overrides |

## Transitive Security Overrides (`pnpm-workspace.yaml`)

- `lodash-es@4.17.21` → `>=4.18.1`
- `nanoid@3.3.3` → `3.3.18`
- `nanoid@4.0.2` → `>=5.1.16`
- `semver@7.8.5` → `>=7.8.6`

## Non-Applicable / Excluded Layers

- **ORM:** Not used; parameterized SQL queries via `pg` Pool directly.
- **Server-Side Cache / Queue (Redis, BullMQ):** Not used; offline sync runs client-side with IndexedDB.
