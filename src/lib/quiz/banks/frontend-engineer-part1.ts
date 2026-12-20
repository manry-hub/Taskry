import type { QuizQuestion } from "@/types/quiz";

export const FRONTEND_ENGINEER_PART1: QuizQuestion[] = [
  {
    id: "fe-p1-01",
    role: "frontend_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "Hours after marketing enables a new above-the-fold hero banner, field telemetry shows mobile Largest Contentful Paint (LCP) jumped from 1.9s to 5.4s because the banner is a 2.8MB unoptimized PNG loaded lazily via JavaScript.",
    prompt: "What is your first engineering move?",
    options: [
      {
        id: "a",
        label:
          "Serve a responsive AVIF/WebP asset with explicit dimensions, remove lazy loading on the hero, add fetchpriority='high', and preload it in the document head.",
      },
      {
        id: "b",
        label:
          "Leave the asset untouched and wrap the entire page shell in a skeleton loader so the delay looks intentional.",
      },
      {
        id: "c",
        label:
          "Ask the CDN team to raise cache TTL to one year so repeat visitors load the 2.8MB file faster.",
      },
    ],
    feedback: {
      recommended:
        "Option A fixes both root causes of the LCP regression: payload size and late resource discovery. First-time mobile visitors need the hero image discoverable in initial HTML with high fetch priority.",
      good:
        "Optimizing format, sizing, eager loading, and preload priority directly reduces real-world LCP on both cold and warm caches.",
      bad:
        "Skeleton loaders hide nothing from LCP metrics, and long cache TTLs do nothing for first-time visitors on slow cellular connections.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Optimize format, eager-load, and preload the hero",
          good: "Cuts transfer bytes dramatically and removes the JS discovery waterfall so the browser paints the hero immediately.",
          bad: "Requires coordinating a compressed asset export or image CDN transform before the fix ships.",
        },
        {
          optionId: "b",
          label: "Mask the delay with a skeleton loader",
          good: "Can smooth perceived layout rhythm briefly during genuine async transitions.",
          bad: "Leaves the actual LCP metric broken at 5.4s and wastes user time waiting on an oversized asset.",
        },
        {
          optionId: "c",
          label: "Only extend CDN cache TTL",
          good: "Helps returning users skip re-downloads once the image is cached locally.",
          bad: "Does zero for first-visit LCP and still burns mobile memory and decode time on a 2.8MB PNG.",
        },
      ],
    },
  },
  {
    id: "fe-p1-02",
    role: "frontend_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Production logs show React hydration mismatches on invoice pages whenever a user opens them from a timezone different from the UTC server. The component renders new Date(invoice.issuedAt).toLocaleDateString() directly during render.",
    prompt:
      "Should you silence the warning by adding suppressHydrationWarning to the date wrapper and move on?",
    feedback: {
      recommended:
        "No. Suppressing the warning leaves users with a visible text flash or wrong calendar date during hydration. Format deterministically with an explicit locale/timezone on both server and client, or render the localized string inside a client-only effect/hook with a safe UTC fallback.",
      good:
        "Eliminating non-deterministic render output keeps SSR HTML, hydrated DOM, and user-visible dates consistent across timezones.",
      bad:
        "Using suppressHydrationWarning as a blanket fix hides real DOM drift and can mask neighboring hydration bugs.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — add suppressHydrationWarning and move on",
          good: "Silences noisy console warnings immediately with a one-line diff.",
          bad: "Leaves inconsistent date text flashing on screen and fails to fix the underlying non-deterministic render.",
        },
        {
          optionId: "no",
          label: "No — make formatting deterministic or explicitly client-localized",
          good: "Produces predictable SSR markup and prevents mismatched dates on financial documents.",
          bad: "Takes slightly more care to choose whether invoices should show UTC, issuer timezone, or viewer timezone.",
        },
      ],
    },
  },
  {
    id: "fe-p1-03",
    role: "frontend_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your company is acquiring two smaller products that need to share your React component library while keeping their own brand colors, typography, and dark mode surfaces.",
    prompt:
      "In one or two sentences, how should you structure your design tokens so components never hardcode brand hex values?",
    feedback: {
      recommended:
        "Introduce a two-tier token system: primitive palette tokens mapped per brand theme into semantic tokens (e.g., --surface-elevated, --text-primary, --accent-action), and require components to consume only semantic tokens via CSS custom properties.",
      good:
        "Separating primitive values from semantic intent lets each brand and color scheme swap values cleanly without rewriting component styles.",
      bad:
        "Letting components reference raw palette names like --blue-600 or brand-specific flags creates brittle conditional styling as new themes arrive.",
    },
  },
  {
    id: "fe-p1-04",
    role: "frontend_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A product manager wants optimistic UI updates on an expense-approval button so managers see 'Approved' instantly before the backend responds. Approvals trigger payout workflows and can fail due to policy limits, stale state, or permission revocation.",
    prompt:
      "Outline the risks you would assess and the safeguards you would require before implementing optimistic updates on this action.",
    feedback: {
      recommended:
        "Key risks include showing false finality on a financial action, losing failed items when managers close the tab, and race conditions if two approvers act simultaneously. Require idempotency keys, explicit pending/syncing visual state, automatic rollback with an actionable error toast on rejection, conflict handling for stale versions, and a confirmation gate or server-ack-only mode for high-value payouts.",
      good:
        "Distinguishing low-risk optimistic interactions (likes, bookmarks) from irreversible financial mutations protects user trust and prevents costly operational mistakes.",
      bad:
        "Updating approval status purely in client state as 'Approved' without rollback, pending indicators, or failure recovery risks silently misleading managers about real payout state.",
    },
  },
  {
    id: "fe-p1-05",
    role: "frontend_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "A team is building a data-heavy dashboard where 90% of state comes from REST endpoints (filters, paginated tables, detail drawers) and only 10% is local UI state (sidebar open, selected theme). Several engineers propose mirroring every API response into a single global Redux slice.",
    prompt: "Which state architecture should you recommend?",
    options: [
      {
        id: "a",
        label:
          "Use a dedicated server-state cache (e.g., TanStack Query or SWR) for API data, URL search params for shareable filters/pagination, and minimal local/store state for pure UI state.",
      },
      {
        id: "b",
        label:
          "Copy all REST responses into Redux slices with manual loading, error, and invalidation booleans for every endpoint.",
      },
      {
        id: "c",
        label:
          "Store everything including fetched arrays and modal flags inside a single root React Context provider.",
      },
    ],
    feedback: {
      recommended:
        "Option A matches each category of state to the right owner: server cache handles deduplication, retries, and invalidation; URL params make filtered views linkable; local UI state stays tiny and fast.",
      good:
        "Separating server cache, URL state, and client UI state cuts boilerplate and prevents stale duplicated data bugs.",
      bad:
        "Mirroring API responses into manual global stores recreates caching poorly, while a monolithic React Context triggers broad unnecessary re-renders.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Server cache + URL params + minimal UI state",
          good: "Built-in cache invalidation, deduplication, shareable links, and focused re-renders.",
          bad: "Adds one small library dependency and requires learning query key conventions.",
        },
        {
          optionId: "b",
          label: "Mirror all REST responses in manual global slices",
          good: "Centralizes inspection in one store if the team already lives exclusively inside Redux DevTools.",
          bad: "Creates heavy boilerplate for caching, background refetching, race conditions, and stale data drift.",
        },
        {
          optionId: "c",
          label: "Put all fetched data and UI flags in root React Context",
          good: "Requires zero extra libraries on very small prototypes.",
          bad: "Every update re-renders large consumer trees and offers no built-in cache invalidation or request deduping.",
        },
      ],
    },
  },
  {
    id: "fe-p1-06",
    role: "frontend_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "Two hours before a stakeholder sprint demo, a teammate submits a PR with a custom confirmation modal built from styled divs. It looks sharp on mouse click, but lacks role='dialog', focus trapping, Escape-to-close, and focus restoration to the trigger button.",
    prompt:
      "Should you block the merge until keyboard accessibility and dialog semantics are fixed (or swapped to an accessible primitive)?",
    feedback: {
      recommended:
        "Yes — especially because swapping in an existing accessible dialog primitive usually takes minutes. Shipping an inaccessible modal locks out keyboard and screen-reader users and sets a pattern the rest of the team will copy.",
      good:
        "Holding the line on core accessibility while offering a fast, practical fix (like adopting the team's dialog primitive) builds quality without being dogmatic.",
      bad:
        "Approving broken focus management just to polish a demo normalizes accessibility debt that rarely gets prioritized later.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — require accessible semantics and focus handling before merge",
          good: "Prevents shipping a keyboard trap/dead-end and reinforces team accessibility standards.",
          bad: "May briefly delay the demo branch unless you pair to swap in an existing accessible primitive.",
        },
        {
          optionId: "no",
          label: "No — approve now and file a follow-up ticket",
          good: "Gets the visual demo merged immediately with zero short-term friction.",
          bad: "Accessibility follow-up tickets frequently slip indefinitely, leaving real users unable to dismiss or operate the modal.",
        },
      ],
    },
  },
  {
    id: "fe-p1-07",
    role: "frontend_engineer",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "You have three remaining engineering days in the sprint. Option 1: fix a 650ms Interaction to Next Paint (INP) freeze when users type in the main search filter table (used by 80% of daily customers). Option 2: migrate an internal deprecated icon library that still compiles and renders correctly.",
    prompt:
      "Which work gets the three days, and what is your brief rationale?",
    feedback: {
      recommended:
        "Allocate the three days to the INP freeze on the search table because it actively degrades core daily workflows for 80% of customers, while the deprecated icon library can be migrated incrementally with zero current user impact.",
      good:
        "Prioritizing measured user-facing responsiveness over internal cleanup maximizes delivered value per engineering day.",
      bad:
        "Spending scarce sprint time on a working icon library leaves a sluggish core interaction hurting customers every session.",
    },
  },
  {
    id: "fe-p1-08",
    role: "frontend_engineer",
    theme: "prioritization",
    format: "long_text",
    context:
      "After a release, four frontend bugs appear in your queue: (1) a checkout button jumps down 48px on mobile right as users tap it (CLS 0.34), (2) a date picker crashes on Safari 16 when users pick Feb 29, (3) toast error notifications lack an ARIA live region, and (4) 35KB of legacy polyfills remain in the desktop bundle.",
    prompt:
      "Order these four fixes from highest to lowest priority and justify each placement based on user impact and risk.",
    feedback: {
      recommended:
        "1) Mobile checkout CLS jump (direct revenue loss and mis-taps on the highest-value flow). 2) Safari 16 date picker crash (hard blocker that stops affected users from completing forms). 3) Missing ARIA live region on error toasts (blocks screen-reader users from noticing failed actions). 4) Removing 35KB of legacy polyfills (incremental performance improvement with no functional breakage).",
      good:
        "Ranking by functional blocking, revenue/conversion damage, accessibility exclusion, and marginal optimization produces a transparent, defensible triage order.",
      bad:
        "Starting with bundle cleanup because it feels clean leaves active checkout friction and hard crashes unaddressed.",
    },
  },
  {
    id: "fe-p1-09",
    role: "frontend_engineer",
    theme: "trade_off",
    format: "single_choice",
    context:
      "You are architecting an internal analytics console used exclusively by authenticated employees inside a corporate network. It does not require SEO, displays heavily personalized real-time charts, and connects to several slow backend aggregations.",
    prompt: "Which rendering strategy is the strongest fit?",
    options: [
      {
        id: "a",
        label:
          "Use CSR (or a lightweight SSR shell) with immediate navigation chrome, independent widget skeletons, and parallel client data fetching.",
      },
      {
        id: "b",
        label:
          "Block full-page SSR until every slow analytics aggregation finishes so the browser receives complete HTML in one shot.",
      },
      {
        id: "c",
        label:
          "Pre-render every user's personalized charts at build time with static site generation (SSG).",
      },
    ],
    feedback: {
      recommended:
        "Option A avoids blocking initial paint on the slowest aggregation while keeping the app shell snappy. Since SEO is irrelevant behind auth, streaming or CSR with independent query boundaries gives the best perceived speed.",
      good:
        "Matching rendering strategy to auth, SEO, and latency constraints avoids slow Time to First Byte (TTFB) and unnecessary server load.",
      bad:
        "Blocking SSR on slow queries makes every navigation wait on the slowest API, and SSG cannot serve real-time personalized data.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "CSR or lightweight SSR shell + parallel widget queries",
          good: "Fast TTFB, non-blocking UI chrome, and isolated loading states for slow aggregations.",
          bad: "Fast charts appear after JS boot, so keeping the initial bundle lean still matters.",
        },
        {
          optionId: "b",
          label: "Wait for all aggregations in blocking SSR",
          good: "Delivers populated HTML immediately once the server finishes responding.",
          bad: "One slow query delays the entire page and inflates server memory under concurrent load.",
        },
        {
          optionId: "c",
          label: "Static build-time generation for personalized charts",
          good: "Fastest possible CDN edge delivery for public, unchanging pages.",
          bad: "Fundamentally mismatched for authenticated real-time per-user dashboards.",
        },
      ],
    },
  },
  {
    id: "fe-p1-10",
    role: "frontend_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "A single settings page needs a basic birth-date input (day, month, year) with min/max bounds. A teammate wants to install a 62KB gzipped third-party calendar library that brings its own localization runtime and CSS overrides.",
    prompt:
      "Should you approve adding the 62KB calendar dependency for this single basic input?",
    feedback: {
      recommended:
        "No. A native date input (or three labeled accessible fields backed by Intl/standard validation) delivers better mobile UX, smaller bundle size, and zero third-party maintenance burden for a simple birth-date field.",
      good:
        "Evaluating bundle weight, mobile ergonomics, and maintenance cost against actual requirements prevents dependency bloat.",
      bad:
        "Pulling in a heavy widget for a trivial input slows initial load, fights platform pickers on phones, and adds upgrade risk.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — install the 62KB calendar library",
          good: "Could make sense if the product needed complex range picking, blackout dates, and identical custom chrome across pages.",
          bad: "Overkill for a birth date, adds heavy JS weight, and is slower to navigate than native wheels or text inputs.",
        },
        {
          optionId: "no",
          label: "No — use native input or lightweight accessible fields",
          good: "Zero extra bundle cost, familiar mobile UI, and trivial long-term maintenance.",
          bad: "Visual styling differs slightly across browsers, which is usually acceptable for a single settings form.",
        },
      ],
    },
  },
  {
    id: "fe-p1-11",
    role: "frontend_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "After enabling aggressive lazy() route splitting on every sub-tab of a workspace view, users complain that clicking between 'Overview', 'Activity', and 'Settings' flashes a loading spinner for 400ms on every first click.",
    prompt:
      "Name two practical techniques to preserve smaller initial bundles while eliminating the jarring tab-switch delay.",
    feedback: {
      recommended:
        "Prefetch likely next-tab chunks on pointer hover/focus or idle time after initial load, and keep small frequently visited sibling tabs in the same route chunk while splitting only genuinely heavy views (like chart editors or PDF exporters).",
      good:
        "Combining strategic chunk grouping with intent-based prefetching balances fast initial load against instant navigation.",
      bad:
        "Either disabling code splitting entirely (bloating startup) or leaving every tiny tab behind a cold network waterfall degrades UX.",
    },
  },
  {
    id: "fe-p1-12",
    role: "frontend_engineer",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Mobile visitors experience a noticeable downward page jump about 1.2 seconds after load. Your Performance trace shows two culprits: a custom web font swapping in with taller line metrics, and an announcement banner injected above the header after a feature-flag request resolves.",
    prompt:
      "Describe how you would diagnose and fix both sources of Cumulative Layout Shift (CLS) cleanly.",
    feedback: {
      recommended:
        "For the web font: preload the critical WOFF2 subset, use font-display: swap paired with metric overrides (size-adjust, ascent-override, descent-override) on the fallback font stack so line heights match before and after swap. For the announcement banner: either evaluate the flag server-side so the banner renders in initial HTML, reserve its known height slot via CSS min-height, or anchor it as a non-shifting overlay/sticky toast rather than pushing main content down after paint.",
      good:
        "Fixing font metrics and server-resolving or reserving space for late banners eliminates layout shift at the source rather than hiding it.",
      bad:
        "Delaying page visibility with opacity: 0 until fonts and flags resolve severely hurts LCP and user perception.",
    },
  },
  {
    id: "fe-p1-13",
    role: "frontend_engineer",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your SaaS platform is expanding to Arabic and Hebrew markets later this year and currently has hundreds of CSS rules using margin-left, padding-right, left: 0, and text-align: left.",
    prompt: "Which styling strategy sets up the cleanest long-term RTL support?",
    options: [
      {
        id: "a",
        label:
          "Adopt CSS logical properties (margin-inline-start, padding-inline-end, inset-inline-start, text-align: start) driven by dir='rtl' on the root element.",
      },
      {
        id: "b",
        label:
          "Duplicate every component stylesheet into a separate .rtl.css file and swap stylesheets when the locale changes.",
      },
      {
        id: "c",
        label:
          "Use JavaScript to inspect window direction and conditionally toggle inline left/right style objects on every element.",
      },
    ],
    feedback: {
      recommended:
        "Option A lets the browser handle horizontal mirroring natively with a single stylesheet, keeping maintenance overhead minimal and avoiding drift between LTR and RTL.",
      good:
        "CSS logical properties make bidirectional layouts a first-class property of your design system rather than a permanent fork.",
      bad:
        "Maintaining duplicate RTL stylesheets doubles bug surface, while JS inline-style mirroring causes hydration/flicker issues and hurts performance.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Use CSS logical properties with dir='rtl'",
          good: "Single source of truth, native browser support, zero runtime JS cost, and works cleanly with SSR.",
          bad: "Directional icons (like back arrows) still need explicit flipping rules where direction carries meaning.",
        },
        {
          optionId: "b",
          label: "Maintain duplicate .rtl.css stylesheets",
          good: "Isolates legacy CSS briefly if you cannot touch existing files.",
          bad: "Doubles maintenance burden and guarantees layout bugs whenever only the LTR stylesheet is updated.",
        },
        {
          optionId: "c",
          label: "Toggle inline left/right styles via JavaScript",
          good: "Works around static CSS in tightly constrained legacy widgets.",
          bad: "Breaks clean separation of styling, hurts SSR consistency, and adds avoidable runtime overhead.",
        },
      ],
    },
  },
  {
    id: "fe-p1-14",
    role: "frontend_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A designer proposes adding continuous scroll-linked parallax backgrounds and bouncy spring page transitions across the entire marketing site. The spec does not mention reduced-motion preferences.",
    prompt:
      "Should you ship those global scroll and spring animations without respecting prefers-reduced-motion?",
    feedback: {
      recommended:
        "No. Ignoring prefers-reduced-motion can trigger vestibular discomfort, dizziness, or nausea for users who explicitly opted out at the OS level. Gate decorative motion behind @media (prefers-reduced-motion: reduce) or switch to subtle instant opacity/state changes.",
      good:
        "Honoring reduced-motion preferences is both an accessibility baseline and a safeguard against sluggish performance on lower-end devices.",
      bad:
        "Treating heavy parallax and spring transitions as mandatory for every visitor excludes sensitive users unnecessarily.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — ship identical motion for everyone",
          good: "Simplifies QA to a single animation state.",
          bad: "Violates WCAG motion accessibility expectations and actively harms users with vestibular sensitivity.",
        },
        {
          optionId: "no",
          label: "No — gate or calm motion for prefers-reduced-motion",
          good: "Delivers full expressive polish where welcomed while staying comfortable and accessible for everyone else.",
          bad: "Requires testing both standard and reduced-motion variants before launch.",
        },
      ],
    },
  },
  {
    id: "fe-p1-15",
    role: "frontend_engineer",
    theme: "decision_making",
    format: "short_text",
    context:
      "You are building a three-step onboarding wizard that includes an email availability check (async API) and strong password rules. Product asks whether you can skip server-side validation because the client schema already catches errors.",
    prompt:
      "State how you would split validation responsibilities between client and server, and why.",
    feedback: {
      recommended:
        "Keep client validation (plus debounced async hints) for instant UX feedback, but treat server-side validation as mandatory source of truth for security, integrity, and race conditions like two users claiming the same email simultaneously.",
      good:
        "Recognizing that client code is always bypassable ensures clean UX without compromising backend data integrity.",
      bad:
        "Dropping server validation leaves API endpoints vulnerable to malformed payloads, spoofed requests, and duplicate records.",
    },
  },
  {
    id: "fe-p1-16",
    role: "frontend_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "A customer dashboard renders five independent widgets, including a third-party charting embed. Yesterday, a malformed dataset caused that single chart widget to throw during render, taking down the entire application via the single root error boundary.",
    prompt:
      "Design the error boundary placement, fallback UX, and telemetry strategy you would propose to the team.",
    feedback: {
      recommended:
        "Wrap each independent widget (especially third-party embeds) in its own localized error boundary so a single failure degrades only that card. Show a calm inline fallback explaining what failed with a Retry action (resetting the boundary key/query). Keep a root boundary as a final safety net for catastrophic shell crashes, and emit structured error telemetry containing widget ID, release version, and user action context without leaking sensitive payloads.",
      good:
        "Granular boundaries contain blast radius while giving users clear recovery paths and engineers actionable observability.",
      bad:
        "Relying solely on a root white-screen error page makes unrelated widgets unusable whenever one chart receives bad data.",
    },
  },
  {
    id: "fe-p1-17",
    role: "frontend_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Your design system team must maintain a reusable ProjectCard component that appears inside a narrow sidebar on desktop, a full-width mobile feed, and a three-column dashboard grid. Viewport media queries keep breaking whenever the card is placed in a new container.",
    prompt: "Where is the best investment of refactoring effort?",
    options: [
      {
        id: "a",
        label:
          "Use CSS container queries so ProjectCard adapts to its own container's inline size regardless of where it is mounted.",
      },
      {
        id: "b",
        label:
          "Add boolean variant props like isSidebar, isModal, and isDashboardMobile with bespoke media queries for every placement.",
      },
      {
        id: "c",
        label:
          "Fork ProjectCard into three separate components so each layout context maintains its own CSS.",
      },
    ],
    feedback: {
      recommended:
        "Option A solves the root mismatch: reusable components care about the space they are given, not the width of the browser window.",
      good:
        "Container queries decouple component layout from page scaffolding and eliminate fragile prop combinations.",
      bad:
        "Placement-specific boolean props and forked components scale poorly every time a new layout slot is introduced.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Adopt CSS container queries on the card wrapper",
          good: "Makes the component genuinely portable across sidebars, modals, grids, and mobile screens.",
          bad: "Requires verifying fallback layout behavior only if you must support very old legacy browser versions.",
        },
        {
          optionId: "b",
          label: "Add placement-specific boolean props",
          good: "Quick patch for a single existing call site.",
          bad: "Tightly couples the card API to page layouts and quickly multiplies into unmaintainable combinations.",
        },
        {
          optionId: "c",
          label: "Fork into three separate card components",
          good: "Gives each screen total layout freedom without touching siblings.",
          bad: "Triples effort for every design token update, accessibility fix, and data change.",
        },
      ],
    },
  },
  {
    id: "fe-p1-18",
    role: "frontend_engineer",
    theme: "prioritization",
    format: "yes_no",
    context:
      "During pre-release polish, you notice global CSS sets outline: none on buttons and links with no replacement focus indicator. At the same time, design wants a subtle gradient sheen added to primary button hover states.",
    prompt:
      "Should restoring accessible keyboard focus rings (:focus-visible) take priority over adding the hover sheen?",
    feedback: {
      recommended:
        "Yes. Removing focus indicators breaks basic keyboard navigation and fails WCAG compliance, whereas a hover sheen is purely decorative.",
      good:
        "Using :focus-visible restores crisp focus rings for keyboard users without showing unwanted rings on routine mouse clicks.",
      bad:
        "Leaving outline: none unreplaced makes forms and navigation effectively unusable for keyboard-only and assistive-tech users.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — restore :focus-visible rings first",
          good: "Fixes a real usability and WCAG failure cleanly with minimal CSS.",
          bad: "Delays a minor visual polish tweak briefly.",
        },
        {
          optionId: "no",
          label: "No — ship the hover sheen first",
          good: "Satisfies a cosmetic hover request immediately.",
          bad: "Leaves keyboard users stranded with zero visual indication of where focus is on the page.",
        },
      ],
    },
  },
  {
    id: "fe-p1-19",
    role: "frontend_engineer",
    theme: "trade_off",
    format: "short_text",
    context:
      "Your app uses stale-while-revalidate caching with a 5-minute stale window across all endpoints. It works great for user profiles and help articles, but now a teammate wants to reuse the same policy on a live concert seat-availability checkout screen.",
    prompt:
      "Why is that caching trade-off risky here, and what cache policy should the checkout screen use instead?",
    feedback: {
      recommended:
        "Serving 5-minute-stale seat inventory causes frequent sold-out errors and frustrated checkout retries. Use zero/short stale time with fresh network validation before checkout and authoritative server-side reservation locks when a seat is selected.",
      good:
        "Tailoring cache freshness to data volatility prevents great UX for static content from becoming broken UX for contested inventory.",
      bad:
        "Treating every API response as equally cacheable creates race conditions and misleading availability on transactional flows.",
    },
  },
  {
    id: "fe-p1-20",
    role: "frontend_engineer",
    theme: "evaluation",
    format: "long_text",
    context:
      "An engineer proposes dropping support for an older mobile Safari version because it accounts for only 3% of total pageviews. Checking analytics, you discover those same users represent 12% of paid checkout conversions and have no easy way to upgrade their older corporate devices.",
    prompt:
      "How would you evaluate this browser support decision, and what pragmatic options would you present to leadership?",
    feedback: {
      recommended:
        "Evaluate browser support by revenue impact, conversion share, and upgradeability — not raw pageviews alone. Present three options: (1) keep core checkout functional via progressive enhancement and targeted polyfills/transpilation while letting cosmetic enhancements degrade gracefully, (2) measure the exact engineering/bundle cost of supporting that version, and (3) set a concrete deprecation threshold with advance user messaging if maintenance cost ever exceeds conversion value.",
      good:
        "Grounding compatibility policy in business value plus engineering cost avoids accidental revenue loss while keeping modern DX moving forward.",
      bad:
        "Dropping a browser purely on a raw traffic percentage ignores disproportionate revenue and leaves paying customers locked out.",
    },
  },
  {
    id: "fe-p1-21",
    role: "frontend_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "After a minor refactor, monitoring flags a 40x spike in API traffic coming from a single filter page. You spot a React useEffect that fetches data whenever `filterOptions` changes — and `filterOptions` is a newly created object literal built inside the component body on every render.",
    prompt: "What is the cleanest immediate fix?",
    options: [
      {
        id: "a",
        label:
          "Depend on the primitive filter values (or a memoized stable object/query key) and trigger the fetch through a deduped data-fetching hook with cancellation.",
      },
      {
        id: "b",
        label:
          "Disable the eslint react-hooks/exhaustive-deps rule and pass an empty dependency array so it runs only once.",
      },
      {
        id: "c",
        label:
          "Wrap the entire fetch in a 2-second setTimeout so the loop slows down while you investigate later.",
      },
    ],
    feedback: {
      recommended:
        "Option A eliminates the unstable reference causing the infinite loop and keeps future filter changes reactive and safe from race conditions.",
      good:
        "Using primitive dependencies or query keys respects React's rendering model and fixes the root cause permanently.",
      bad:
        "Silencing exhaustive-deps breaks legitimate refetches when filters change, and setTimeout only slows down an infinite loop instead of stopping it.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Stabilize dependencies and use proper request cancellation",
          good: "Stops the request storm immediately while keeping filter updates accurate and race-free.",
          bad: "Requires verifying which primitive fields truly drive the API query.",
        },
        {
          optionId: "b",
          label: "Remove dependencies and silence ESLint",
          good: "Halts the infinite loop on initial mount.",
          bad: "Breaks filter updates silently and hides future stale-closure bugs.",
        },
        {
          optionId: "c",
          label: "Throttle the loop with setTimeout",
          good: "Temporarily softens request rate per tab.",
          bad: "Still leaks endless requests and leaves the broken render-fetch cycle in production.",
        },
      ],
    },
  },
  {
    id: "fe-p1-22",
    role: "frontend_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "You are replacing legacy window.confirm() calls with a custom async confirmation modal. A user presses Enter on a 'Delete Item' button, the modal opens, they press Escape to cancel, and currently focus drops all the way back to document.body.",
    prompt:
      "Should you explicitly restore focus to the 'Delete Item' trigger button when the modal is dismissed without deleting?",
    feedback: {
      recommended:
        "Yes. When a modal closes via Escape or Cancel, keyboard and screen-reader users expect focus to return directly to the control that opened it (or to a logical next element if the trigger was deleted).",
      good:
        "Consistent focus restoration prevents users from losing their place in long tables or lists after canceling an action.",
      bad:
        "Dropping focus to document.body forces keyboard users to tab through the entire page header and navigation again.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — restore focus to the trigger on cancel/Escape",
          good: "Preserves reading and keyboard position and matches WAI-ARIA dialog authoring expectations.",
          bad: "Requires handling the delete-confirmed case separately so you do not focus a removed DOM node.",
        },
        {
          optionId: "no",
          label: "No — leave focus on document.body",
          good: "Avoids tracking the previously focused element ref.",
          bad: "Breaks keyboard flow and disorients screen-reader users after routine cancellations.",
        },
      ],
    },
  },
  {
    id: "fe-p1-23",
    role: "frontend_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your team wants to prevent performance regressions by adding Core Web Vitals and bundle-size checks to CI, but engineers worry that noisy synthetic lab runs will randomly block urgent PRs.",
    prompt:
      "How would you design a reliable CI performance gate that catches real regressions without constant false positives?",
    feedback: {
      recommended:
        "Gate strictly on deterministic metrics (gzipped JS/CSS bundle size deltas per route), run synthetic Lighthouse/CWV checks as median-of-3 advisory warnings with generous variance thresholds, and pair CI with Real User Monitoring (RUM) alerts for true field regressions.",
      good:
        "Separating deterministic build-time budgets from noisy lab timing keeps developers trusting CI while still protecting real user speed.",
      bad:
        "Hard-failing PRs on a single jittery Lighthouse timing run leads teams to bypass or delete the check within weeks.",
    },
  },
  {
    id: "fe-p1-24",
    role: "frontend_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Marketing and support have embedded four third-party scripts (analytics, session replay, A/B testing, and live chat) directly in the document head. Field data shows degraded INP and long main-thread blocking tasks on mid-tier Android phones.",
    prompt:
      "Explain how you would audit the impact, quantify the risk of each script, and mitigate blocking behavior without breaking business needs.",
    feedback: {
      recommended:
        "Measure each script independently in a throttled mobile performance trace (Long Tasks, script evaluation time, total bytes) and correlate with RUM INP/attribution. Remove unused tags first, defer non-critical scripts (async/defer or load after idle/interaction, e.g., chat widget facade until clicked), keep anti-flicker A/B scripts tightly scoped or move experimentation server-side, and establish an owner + performance budget for any new third-party tag.",
      good:
        "Quantifying each vendor's exact main-thread cost lets product and marketing weigh business value against conversion loss objectively.",
      bad:
        "Blanket-blocking all marketing tools breaks attribution and support, while leaving all four synchronous in head punishes mobile users.",
    },
  },
  {
    id: "fe-p1-25",
    role: "frontend_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Right after each production deployment, users who kept a browser tab open from the previous release hit a blank error screen when clicking a lazy-loaded route because the old content-hashed JS chunk filename was purged from the server.",
    prompt: "Which approach best handles stale chunk load failures?",
    options: [
      {
        id: "a",
        label:
          "Retain previous hashed JS chunks on the CDN for a overlap window and add a guarded chunk-error handler that prompts or performs a single reload if a chunk 404s.",
      },
      {
        id: "b",
        label:
          "Stop using content hashes in chunk filenames so every deploy overwrites the same static filename.",
      },
      {
        id: "c",
        label:
          "Auto-reload the browser silently inside an unconditional catch block with no retry guard.",
      },
    ],
    feedback: {
      recommended:
        "Option A solves both sides: retaining old chunks prevents almost all 404s for open tabs, and a once-only reload guard recovers cleanly if a chunk genuinely disappears (without risking an infinite reload loop).",
      good:
        "Combining CDN retention with guarded recovery makes zero-downtime deployments invisible to long-running browser tabs.",
      bad:
        "Dropping content hashes breaks long-term caching and mixes incompatible JS versions, while unguarded auto-reloads can loop infinitely during real outages.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Retain old chunks + guarded single reload fallback",
          good: "Prevents most deploy errors outright and gracefully recovers tabs left open across multiple releases.",
          bad: "Adds minor CDN storage overhead for retained build artifacts over the retention window.",
        },
        {
          optionId: "b",
          label: "Remove content hashes from filenames",
          good: "Keeps filenames predictable across builds.",
          bad: "Causes cache poisoning and runtime mismatches between cached old code and newly deployed chunks.",
        },
        {
          optionId: "c",
          label: "Unconditional auto-reload on any chunk error",
          good: "Recovers fast from a single stale deploy hash.",
          bad: "Creates a brutal infinite refresh loop if a CDN outage or ad-blocker actually blocks the script.",
        },
      ],
    },
  },
  {
    id: "fe-p1-26",
    role: "frontend_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "During code review, a junior engineer submits a clean, responsive two-dimensional dashboard layout using CSS Grid. It passes accessibility checks, matches the design spec across breakpoints, and has zero bugs — you simply prefer writing Flexbox out of habit.",
    prompt:
      "Should you request changes requiring them to rewrite the working CSS Grid layout in Flexbox?",
    feedback: {
      recommended:
        "No. CSS Grid is actually the natural tool for two-dimensional layouts. Blocking a correct, idiomatic PR over personal style preference slows delivery and erodes a junior engineer's confidence.",
      good:
        "Reserving review comments for correctness, accessibility, maintainability, and established repo conventions keeps reviews high-signal and fair.",
      bad:
        "Enforcing arbitrary personal habits wastes review cycles and teaches teammates to optimize for the reviewer's taste instead of good engineering.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — request a rewrite to Flexbox",
          good: "Matches one reviewer's personal comfort level.",
          bad: "Adds pointless churn, discourages a valid modern CSS choice, and delays a clean PR.",
        },
        {
          optionId: "no",
          label: "No — approve the working CSS Grid layout",
          good: "Encourages picking the right CSS primitive for 2D layout and builds trust through constructive review.",
          bad: "None, assuming the browser target and repository conventions support CSS Grid.",
        },
      ],
    },
  },
];
