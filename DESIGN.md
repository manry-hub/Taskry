# DESIGN.md — Taskry

> **Mode:** `New Project Mode` (`PLANNING`). No application UI code exists yet; this document records approved design direction and unapproved proposals derived from [PR-TI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/PR-TI.md), [PRD.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/docs/dev/PRD.md), and the primary UI reference [.reference/ui/orbit-template](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/ui/orbit-template). Do not treat these tokens or components as already implemented.

---

## 1. Visual Direction & Dials

- **Page Kind & Audience:** Minimalist, distraction-free weekly task planner PWA for a single personal owner across desktop, tablet, and mobile.
- **Visual Language:** Calm, neutral-first workspace inspired by `orbit-template` (`radix-luma` / `neutral` base) paired with Linear/WeekToDo clarity. Color is reserved for semantic task priorities, custom list indicators, current-day emphasis, and sync/error states—not decorative gradients or glassmorphism.
- **Design Dials (per [UI.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/static/rules/antislop/UI.md)):**
  - `ENERGY: 1 (Calm)` — Quiet monochrome surfaces so user tasks and list colors stand out without visual noise.
  - `RHYTHM: 1 (Uniform)` — Predictable 7-column Monday–Sunday board and uniform task card anatomy.
  - `MOTION: 2 (Transitions and reveals)` — Crisp state transitions and `dnd-kit` drag-and-drop feedback; honor `prefers-reduced-motion`.

---

## 2. Design System & Tokens (Approved Reference: `orbit-template`)

Taskry adopts the Tailwind CSS v4 + `shadcn/ui` token architecture from [orbit-template/components.json](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/ui/orbit-template/components.json) and [orbit-template/app/globals.css](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/ui/orbit-template/app/globals.css):

- **UI Primitive System:** `shadcn/ui` (`radix-luma` style, `neutral` base color, CSS variables enabled, `lucide-react` icons).
- **Typography:** `Inter` (`next/font/google`, `latin` subset) as the primary UI typeface ([orbit-template/app/layout.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/ui/orbit-template/app/layout.tsx)).
  - *Purpose:* High legibility at compact card and calendar-column densities.
- **Color Tokens (OKLCH Light & `.dark` Themes):**
  - Neutral surface hierarchy (`--background`, `--card`, `--popover`, `--muted`, `--border`, `--sidebar*`) with `next-themes` (`system`, `light`, `dark` matching `settings.theme` in `DATABASE.md`).
  - Semantic `--destructive` token for delete/error states; `--ring` for accessible keyboard focus indicators.
  - *Anti-slop constraint:* No generic blue-purple gradients, neon glows, background grids, or stacked glassmorphic layers.
- **Radii & Elevation:**
  - Base `--radius: 0.625rem` (`10px`) with `--radius-sm` (`0.6x`), `--radius-md` (`0.8x`), `--radius-lg` (`1x`), `--radius-xl` (`1.4x`).
  - Flat surface hierarchy separated by hairline `1px` `--border` rules; reserve elevation/shadows strictly for floating popovers, modals, and active drag-and-drop cards.

---

## 3. Layout & Navigation Architecture

Follows the `SidebarProvider` + `AppSidebar` + `AppHeader` + scrollable `main` shell pattern from [orbit-template/components/layout/app-layout.tsx](file:///home/ughway/Debiancode/Myprojects/Taskry/.reference/ui/orbit-template/components/layout/app-layout.tsx), adapted for Taskry's weekly planner:

- **Sidebar (`AppSidebar`):**
  - Taskry wordmark/logo (placeholder until final brand mark is provided).
  - Primary views: `My Week`, `Today`, `Upcoming`, `All Tasks`, `Completed`.
  - `Custom Lists` section (color dot/icon + list name + quick add/edit).
  - `Settings` (theme, `weekStartsOn`, `timeFormat`, JSON Export/Import).
- **Header (`AppHeader`):**
  - Active week date range, `Previous` / `Today` / `Next` week navigation, search/filter trigger, **Sync Status pill** (`saving`, `saved`, `offline`, `error`), and theme toggle.
- **Main Workspace (`My Week`):**
  - Seven-day Monday–Sunday board (`settings.weekStartsOn: 1`).
  - Each day column displays date header, **current-day highlight**, completed/pending task counts, quick-add task trigger, and draggable task cards.

---

## 4. Core Components & Required States

### Task Card
- **Contents:** Completion checkbox, title, priority badge/indicator, scheduled time (`startTime`–`endTime`), subtask progress (e.g., `2/5` or compact bar), and custom list color indicator.
- **Drag & Drop:** `dnd-kit` sortable within a day and draggable across day columns with clear drop-target highlight.

### Required Interactive & Data States
- **Standard States:** Hover, active, disabled, and WCAG AA keyboard focus (`--ring` visible outline) on every interactive control.
- **Data & Sync States:**
  - **Loading:** Skeleton day columns / task placeholders on initial fetch.
  - **Empty:** Clear per-day or filtered empty state with direct "Add task" action.
  - **Offline:** Persistent banner/indicator (`offline`) showing local edits are queued in IndexedDB.
  - **Conflict (`409`):** Explicit reconciliation modal/banner (**"Keep Local / Use Remote"**) when same-task collisions occur; never silent overwrite.
  - **Error:** Actionable inline/toast error with retry without discarding local edits.

---

## 5. Responsive Behavior & Accessibility

- **Desktop:** Persistent `AppSidebar` + 7-day board.
- **Tablet:** Collapsible `AppSidebar` + horizontally scrollable planner board.
- **Mobile:** Compact navigation/drawer + single-day or horizontally navigable planner + responsive task editor; **zero viewport-level horizontal overflow**.
- **Accessibility:** WCAG AA contrast (`4.5:1` normal text, `3:1` large text) in both light and dark themes; full keyboard navigation (Escape closes dialogs/drawers, keyboard-accessible `dnd-kit` sensors); `prefers-reduced-motion` respected.

---

## 6. Proposals & Open Visual Decisions

- **Proposal (Unapproved Draft):** Use `orbit-template`'s `--chart-1..5` OKLCH hues or muted Tailwind semantic tokens as the default palette for Taskry's 5 starter custom lists (`Personal`, `University`, `Work`, `Projects`, `Learning`) and priority badges.
- **Open Visual Decisions:**
  1. **Brand Mark / PWA Icons:** Final SVG logo mark and `192x192` / `512x512` PWA icon artwork (use simple geometric placeholder until supplied).
  2. **Task Editor Surface:** Side sheet/drawer vs. centered modal dialog on desktop when editing Markdown descriptions and subtasks.
  3. **Card Density:** Compact single-line vs. expanded multi-line default on the 7-day board.
