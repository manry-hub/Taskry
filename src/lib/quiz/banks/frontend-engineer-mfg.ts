import type { QuizQuestion } from "@/types/quiz";

export const FRONTEND_ENGINEER_MFG: QuizQuestion[] = [
  {
    id: "fe-mfg-01",
    role: "frontend_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "Line 3 operators wearing thick cut-resistant nitrile gloves report accidentally scrapping good assemblies twice this week because the 'Scrap Lot' button sits 6px beside the 'Pass Inspection' button at 36x36px on the mounted 10-inch HMI tablet.",
    prompt: "What immediate UI change fixes the root problem safely?",
    options: [
      {
        id: "a",
        label:
          "Enlarge both targets to at least 64x64px with generous spatial separation, visually demote 'Scrap Lot' to a secondary destructive style, and add a clear confirmation step showing the lot ID before committing scrap.",
      },
      {
        id: "b",
        label:
          "Keep the 36x36px layout and add a small tooltip telling operators to press carefully with the tip of a stylus.",
      },
      {
        id: "c",
        label:
          "Swap the positions of 'Pass Inspection' and 'Scrap Lot' so muscle memory stops hitting the wrong side.",
      },
    ],
    feedback: {
      recommended:
        "Option A respects physical glove ergonomics and error-proofing (poka-yoke). Large targets, clear spatial separation, destructive visual hierarchy, and lot-ID confirmation eliminate accidental scrap without slowing normal pass actions.",
      good:
        "Physical separation, oversized tap targets, and friction only on destructive actions match how gloved shop-floor operators actually interact with HMIs.",
      bad:
        "Tooltips do not exist on touchscreens, styluses get lost on assembly lines, and swapping button positions causes even more errors from existing muscle memory.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Resize targets, separate actions, and confirm scrap",
          good: "Prevents fat-finger mis-taps in gloves while keeping the happy-path 'Pass' action fast and single-tap.",
          bad: "Requires re-flowing the tablet toolbar slightly and validating that it still fits in landscape and portrait mounts.",
        },
        {
          optionId: "b",
          label: "Add a stylus tooltip",
          good: "Zero layout change in the codebase.",
          bad: "Hover tooltips are invisible on touchscreens and forcing operators to grab a stylus breaks cycle-time targets.",
        },
        {
          optionId: "c",
          label: "Swap button positions",
          good: "Quick CSS flex-order change.",
          bad: "Weaponizes existing muscle memory and increases accidental scrap rates immediately after deploy.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-02",
    role: "frontend_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "At the packing kiosk, operators use a USB HID barcode scanner that types characters followed by Enter. Whenever a 'Quantity Confirmed' toast or modal closes, focus falls back to document.body, so the next barcode scan vanishes silently and creates missing-serial exceptions in ERP.",
    prompt:
      "Should you solve this by listening to global window keydown events and routing every keypress into the serial input regardless of which screen or modal is open?",
    feedback: {
      recommended:
        "No. Blindly capturing every global keydown event breaks manual quantity edits, search boxes, notes fields, and accessibility shortcuts. Instead, restore focus explicitly to the scan input after modal/toast dismissal, isolate scanner input via timing/prefix heuristics or a dedicated kiosk scan mode, and show a visible scan-ready indicator.",
      good:
        "Intentional focus management plus scanner-aware input handling protects both rapid barcode scanning and legitimate keyboard entry.",
      bad:
        "Global keypress hijacking corrupts numbers when operators type in dialogs and creates fragile edge cases across browsers.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — hijack all global keydown events",
          good: "Catches rapid scans even when the input loses DOM focus momentarily.",
          bad: "Steals keystrokes from search inputs, login PIN fields, and exception note textareas, causing silent data corruption.",
        },
        {
          optionId: "no",
          label: "No — manage focus explicitly and guard scan state",
          good: "Keeps normal form inputs working, restores focus reliably after dialogs close, and visually signals when the kiosk is ready to scan.",
          bad: "Requires auditing every modal, toast, and blur path on the packing screen to ensure focus returns cleanly.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-03",
    role: "frontend_engineer",
    theme: "strategic_thinking",
    format: "long_text",
    context:
      "Your team maintains one React HMI codebase deployed across two very different lighting environments: an enclosed night-shift control room running dim ambient lighting, and an open assembly bay beneath skylights where noon sunlight washes out standard dark-mode dashboards.",
    prompt:
      "Outline your frontend theming and visual token strategy so both environments stay legible without maintaining two forked component libraries.",
    feedback: {
      recommended:
        "Define semantic design tokens (surface, foreground, border, alarm-critical, status-ok) mapped to explicit themes: a low-glare dark control-room theme and a high-contrast sunlit light theme meeting at least 7:1 text contrast. Support manual shift/station theme overrides persisted per device, avoid relying on color alone by pairing status hues with distinct icons/shapes and text labels, and test on actual factory-mounted panels under real overhead glare rather than calibrated office monitors.",
      good:
        "Strong answers combine semantic CSS variables, WCAG AAA-level contrast for safety/status text, non-color redundancy, per-station persistence, and physical hardware validation.",
      bad:
        "Weak answers rely on OS prefers-color-scheme alone (which panel PCs never toggle automatically) or invert colors with a crude CSS filter.",
    },
  },
  {
    id: "fe-mfg-04",
    role: "frontend_engineer",
    theme: "risk_assessment",
    format: "single_choice",
    context:
      "Maintenance tablets in the stamping wing lose Wi-Fi behind steel presses for 20 to 40 minutes at a time. Your offline-first inspection form queues drafts in IndexedDB and silently auto-syncs on reconnect. Yesterday, an operator changed a torque spec on the desktop app while a tablet was offline; when the tablet reconnected, its stale draft overwrote the newer server record without warning.",
    prompt: "Which conflict-handling design reduces operational risk best?",
    options: [
      {
        id: "a",
        label:
          "Attach the base record version/timestamp to every queued mutation, reject mismatched writes on the server with 409 Conflict, and surface a clear side-by-side resolution banner so the operator keeps or merges the newer spec explicitly.",
      },
      {
        id: "b",
        label:
          "Switch the sync queue to always overwrite using the client's local wall-clock timestamp (last-write-wins).",
      },
      {
        id: "c",
        label:
          "Disable offline queueing entirely and block form entry whenever navigator.onLine reports false.",
      },
    ],
    feedback: {
      recommended:
        "Option A prevents silent corruption of safety-critical torque specs while preserving offline productivity behind steel presses. Explicit version checks plus clear operator conflict resolution protect traceability and audit compliance.",
      good:
        "Optimistic concurrency with visible conflict states keeps offline-first forms trustworthy in regulated manufacturing environments.",
      bad:
        "Client wall-clock last-write-wins fails with clock drift and silently erases newer specs, while disabling offline mode halts inspections in dead zones.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Version-checked sync with conflict resolution UI",
          good: "Guarantees zero silent overwrites of torque or calibration limits and preserves an auditable trail of who chose which value.",
          bad: "Adds extra server contract logic and a dedicated conflict card in the tablet UI.",
        },
        {
          optionId: "b",
          label: "Client-timestamp last-write-wins",
          good: "Simple to implement with no extra UI states.",
          bad: "Tablet clock drift or stale edits silently overwrite valid engineering spec updates, risking defective parts.",
        },
        {
          optionId: "c",
          label: "Disable offline mode completely",
          good: "Eliminates sync conflicts altogether.",
          bad: "Renders the tablet unusable in known Wi-Fi dead zones, forcing operators back to loose paper sheets.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-05",
    role: "frontend_engineer",
    theme: "decision_making",
    format: "yes_no",
    context:
      "A CNC spindle telemetry screen subscribes to a WebSocket pushing 50 messages per second. On aging dual-core Intel Celeron kiosk PCs, passing every raw packet straight into React useState causes 400ms+ UI freezes whenever an operator tries to tap 'Stop Cycle'.",
    prompt:
      "Should you immediately request a hardware upgrade budget for all 40 kiosk PCs before changing how the frontend ingests and renders the WebSocket stream?",
    feedback: {
      recommended:
        "No. Calling setState 50 times per second on a single view wastes CPU even on faster hardware, and human operators cannot read 50 text updates per second anyway. Buffer incoming frames in a ref or worker, flush rendered state on a throttled cadence (e.g., 2–5 Hz for readouts, requestAnimationFrame for live traces), and keep safety/control buttons responsive before evaluating any hardware spend.",
      good:
        "Decoupling network ingestion rate from DOM render rate fixes the freeze immediately at zero capex and guarantees 'Stop Cycle' stays responsive.",
      bad:
        "Throwing faster CPUs at an unthrottled React render loop masks an architectural bug and delays fixing a responsiveness issue on live machines.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — replace the kiosk hardware first",
          good: "Adds headroom for future heavier UI features once installed.",
          bad: "Expensive, slow to procure across 40 stations, and still wastes main-thread cycles rendering invisible 50 Hz text updates.",
        },
        {
          optionId: "no",
          label: "No — buffer and throttle frontend renders first",
          good: "Restores instant touch response on existing hardware in one sprint and separates real-time sampling from human-readable display cadence.",
          bad: "Requires careful buffer management so peak/fault spikes are never accidentally averaged away between ticks.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-06",
    role: "frontend_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "During shift changes at 06:00 and 14:00, incoming line leads ignore your new digital handover dashboard and continue walking the line with clipboards, claiming the screen 'hides what actually went wrong last shift' behind nested tabs.",
    prompt:
      "Describe how you would lead the redesign and rollout alongside line leads so the digital handover actually replaces the clipboard.",
    feedback: {
      recommended:
        "Shadow both outgoing and incoming leads during two real shift changes before touching code to observe what they write in the margins—typically open downtime tickets, temporary quality holds, bypasses, and parts running low. Redesign a single scannable 'Shift Brief' landing view that surfaces those exceptions above the fold with zero tab clicking, keep one-tap note/voice entry for edge context, pilot it on one line with a respected lead champion, and iterate on friction before deprecating paper.",
      good:
        "Strong answers emphasize direct floor observation, designing for exception-first scanning, respecting operator trust, and running a small pilot before a plant-wide mandate.",
      bad:
        "Weak answers blame operators for resisting change, add mandatory click-through acknowledgements, or redesign strictly from manager spreadsheets.",
    },
  },
  {
    id: "fe-mfg-07",
    role: "frontend_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "You have two frontend engineers available for a one-week sprint before a customer quality audit. Three items are on the board: (1) fixing illegible yellow-on-white Andon alarm banners on the overhead TV wallboards, (2) upgrading the SPC chart library to add smooth hover zoom animations, and (3) adding a saved-filter dropdown to the supervisor work-order board.",
    prompt: "How should you allocate the two engineers for the week?",
    options: [
      {
        id: "a",
        label:
          "Assign one engineer to fix and physically verify the Andon alarm contrast across every bay wallboard, and the second to ship the saved-filter dropdown only after confirming zero regressions in alarm visibility; defer the SPC zoom animation upgrade until after the audit.",
      },
      {
        id: "b",
        label:
          "Put both engineers on the SPC chart library upgrade because auditors like smooth visual charts.",
      },
      {
        id: "c",
        label:
          "Split time evenly across all three items so each ticket moves forward to roughly 70% completion by Friday.",
      },
    ],
    feedback: {
      recommended:
        "Option A protects operational safety and audit readiness first. Illegible alarm banners are a real defect on the shop floor, while smooth SPC animations are purely cosmetic polish that introduces upgrade risk right before an audit.",
      good:
        "Prioritizing safety-critical legibility and fully finished work over half-done tickets yields the highest value and lowest pre-audit risk.",
      bad:
        "Upgrading a charting library before an audit adds regression risk for zero compliance gain, and leaving all three items 70% done ships nothing.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Fix Andon contrast first, keep SPC upgrade deferred",
          good: "Resolves an active floor-visibility defect and delivers complete, verified improvements with low regression risk.",
          bad: "Postpones the SPC zoom convenience feature to a later sprint.",
        },
        {
          optionId: "b",
          label: "Focus both engineers on SPC animations",
          good: "Makes interactive desktop exploration feel slicker.",
          bad: "Leaves unreadable line alarms broken and risks breaking core SPC plots right before an external audit.",
        },
        {
          optionId: "c",
          label: "Advance all three items to 70%",
          good: "Gives the illusion of parallel progress in standup.",
          bad: "Ships zero usable value before the audit and maximizes context-switching overhead.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-08",
    role: "frontend_engineer",
    theme: "prioritization",
    format: "short_text",
    context:
      "At 07:30 on a plant launch Monday, four frontend issues arrive simultaneously: (1) a CSS alignment gap on the archived shift report PDF, (2) a React crash blocking login on Line 2's barcode kiosk, (3) a slow 3-second filter on the weekly OEE summary table, and (4) an incorrect Spanish label on a non-critical export button.",
    prompt:
      "Rank these four issues from highest to lowest priority and state the single sentence rationale for your #1 choice.",
    feedback: {
      recommended:
        "Order: (1) Line 2 kiosk login crash, (2) incorrect Spanish label on export button (if operators might trigger the wrong action), (3) 3-second OEE summary filter, (4) archived PDF alignment gap. Rationale: the login crash stops active production and traceability on Line 2 right now, whereas reporting and archival issues do not halt parts moving down the line.",
      good:
        "Ranks active line-stoppage defects decisively at #1 and distinguishes live operator impact from back-office reporting polish.",
      bad:
        "Prioritizes visual PDF formatting or desktop OEE speed ahead of a kiosk crash blocking shop-floor execution.",
    },
  },
  {
    id: "fe-mfg-09",
    role: "frontend_engineer",
    theme: "trade_off",
    format: "single_choice",
    context:
      "A quality engineering screen renders 6 simultaneous Statistical Process Control (SPC) charts, each plotting 2,000 rolling measurement points plus live upper/lower control limits, running 24/7 inside Chrome on fanless industrial panel PCs with 4 GB RAM.",
    prompt: "Which rendering approach gives the best balance of performance and maintainability?",
    options: [
      {
        id: "a",
        label:
          "Use HTML5 Canvas (via a lightweight charting library) for the dense data series with downsampled rolling windows, while keeping axis labels, control-limit annotations, and tooltips in crisp DOM overlays.",
      },
      {
        id: "b",
        label:
          "Render all 12,000 data points as individual interactive React-managed <circle> SVG nodes with hover listeners attached to each node.",
      },
      {
        id: "c",
        label:
          "Ask the backend to generate static PNG images every 5 seconds and swap <img> tags with cache-busting query strings.",
      },
    ],
    feedback: {
      recommended:
        "Option A avoids choking the browser with 12,000+ live SVG DOM nodes while keeping crisp accessible text, exact control-limit callouts, and interactive inspection for out-of-spec points on modest 4 GB panel PCs.",
      good:
        "Hybrid Canvas-for-points plus DOM-for-semantics delivers smooth 24/7 stability without memory bloat or losing accessibility.",
      bad:
        "12,000 React-managed SVG nodes inflate memory and GC pauses over multi-day kiosk uptimes, while server-rendered PNGs remove client-side inspection and spike network load.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Canvas for data series + DOM for labels/annotations",
          good: "Keeps DOM node count tiny and memory flat across 24/7 operation while retaining sharp text and screen-reader-friendly summaries.",
          bad: "Hit-testing individual points requires coordinate math or library support instead of native DOM hover events.",
        },
        {
          optionId: "b",
          label: "12,000 individual React SVG nodes",
          good: "Easy to style with plain CSS and attach standard DOM event handlers.",
          bad: "Triggers heavy layout/reconciliation lag and steady RAM pressure on 4 GB fanless panel PCs.",
        },
        {
          optionId: "c",
          label: "Poll server-generated PNG images every 5s",
          good: "Shifts chart rendering work off the client CPU.",
          bad: "Breaks responsive resizing, prevents inspecting exact sample timestamps, and flickers on every refresh.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-10",
    role: "frontend_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "The plant is rolling out a multilingual operator UI in English, Spanish, and Vietnamese. To meet Friday's demo deadline, a vendor suggests running all 420 UI strings—including safety warnings, lockout-tagout prompts, and defect codes—through a raw machine-translation API and shipping straight to Line 1 without shop-floor review.",
    prompt:
      "Is machine-translated output sufficient to ship to production operators on Line 1?",
    feedback: {
      recommended:
        "No. Raw machine translation frequently mangles domain-specific manufacturing idioms ('scrap', 'rework', 'purge', 'lockout', 'die change') and can invert negation or create ambiguous safety instructions. Ship machine translations only as internal drafts, and require review by bilingual floor leads/EHS before enabling a locale in production—plus test text expansion so longer Spanish/Vietnamese labels do not truncate critical buttons.",
      good:
        "Treating translation quality and layout expansion as safety-critical QA gates prevents costly operator errors.",
      bad:
        "Shipping unreviewed machine translations for lockout-tagout or defect classification puts both worker safety and product quality at risk.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — ship raw machine translation for Friday",
          good: "Hits the demo checkbox quickly with minimal upfront coordination.",
          bad: "Introduces confusing or hazardous terminology for machine actions and overflows compact kiosk buttons.",
        },
        {
          optionId: "no",
          label: "No — require bilingual floor/EHS review and layout checks",
          good: "Ensures terminology matches real plant vocabulary and verifies translated strings fit without clipping.",
          bad: "Requires scheduling review sessions with bilingual leads before flipping the new locale flag on.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-11",
    role: "frontend_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "An overhead 65-inch Andon display hangs 18 meters above the final assembly line under bright sodium-vapor lighting. Supervisors say the current layout looks great on a laptop but they cannot tell which station stopped without walking over and squinting.",
    prompt:
      "List three concrete CSS/UI changes you would make so line status is unmistakable from 18 meters away.",
    feedback: {
      recommended:
        "Key changes include: (1) drastically increase primary status/station-ID font size and weight (e.g., clamp/viewport units targeting 80px+ numerals) while removing low-value secondary metadata; (2) maximize luminance contrast with a solid full-cell background shift for faulted stations paired with bold non-color iconography/patterns; (3) switch to tabular numerals (font-variant-numeric: tabular-nums) for downtime timers so digits never jitter horizontally.",
      good:
        "Answers address viewing distance, ambient glare contrast, visual hierarchy reduction, and stable numeric alignment.",
      bad:
        "Answers suggest minor tweaks like changing font-family or shrinking padding without solving far-field legibility.",
    },
  },
  {
    id: "fe-mfg-12",
    role: "frontend_engineer",
    theme: "problem_solving",
    format: "single_choice",
    context:
      "Your work-order dispatch board streams live updates over Server-Sent Events (SSE). Whenever a forklift driver marks a pallet staged, the board replaces the entire work-order array in state, causing scroll position to jump to the top and canceling any manager's active drag-and-drop reorder mid-gesture.",
    prompt: "Which frontend state update pattern resolves both symptoms cleanly?",
    options: [
      {
        id: "a",
        label:
          "Key every row by stable workOrderId, merge incoming SSE deltas incrementally in place, and buffer external reordering updates while a drag interaction is active—reconciling cleanly on drop.",
      },
      {
        id: "b",
        label:
          "Replace SSE with a full page window.location.reload() every 60 seconds so the board stays clean.",
      },
      {
        id: "c",
        label:
          "Disable live updates altogether and instruct dispatchers to press F5 whenever they want fresh data.",
      },
    ],
    feedback: {
      recommended:
        "Option A preserves DOM identity, scroll offset, and active pointer gestures while keeping the board genuinely real-time. Merging by ID and deferring visual re-sort during active drags prevents the UI from fighting the user.",
      good:
        "Stable keys, delta merges, and gesture-aware buffering are the textbook fix for collaborative live boards.",
      bad:
        "Forced reloads destroy unsaved filters and jump scroll positions; manual F5 breaks real-time awareness of urgent line shortages.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Stable IDs, delta merges, and pause re-sort during drag",
          good: "Keeps scroll position rock-steady and protects in-progress drag gestures without losing incoming server changes.",
          bad: "Adds slightly more state reconciliation logic and a subtle indicator if an item updated while paused.",
        },
        {
          optionId: "b",
          label: "Full page reload every 60 seconds",
          good: "Guarantees zero client state drift after each reload.",
          bad: "Wipes active filters, interrupts operators mid-task, and makes the screen flash constantly.",
        },
        {
          optionId: "c",
          label: "Remove live updates and rely on manual F5",
          good: "Eliminates unexpected UI shifts completely.",
          bad: "Leaves planners assigning work orders based on stale pallet statuses and causes double-dispatch errors.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-13",
    role: "frontend_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Shared Android rugged tablets run 24/7 in kiosk mode and cache Standard Operating Procedure (SOP) PDFs, work-instruction diagrams, and offline inspection drafts. After six weeks, several tablets ran out of browser storage and silently dropped newly queued inspection forms.",
    prompt:
      "Name the browser storage API safeguards and eviction strategy you would put in place to prevent silent inspection data loss.",
    feedback: {
      recommended:
        "Request persistent storage via navigator.storage.persist(), monitor quota headroom with navigator.storage.estimate(), and separate caches cleanly: keep large read-only SOP PDFs in a bounded LRU Cache Storage bucket that evicts oldest/unused versions first, while isolating unsynced inspection drafts in IndexedDB and surfacing a prominent warning banner well before hitting 80% quota.",
      good:
        "Differentiates replaceable reference assets (SOPs) from irreplaceable unsynced user submissions and monitors real quota usage proactively.",
      bad:
        "Suggests clearing all browser storage on a schedule, which would wipe unsynced operator records.",
    },
  },
  {
    id: "fe-mfg-14",
    role: "frontend_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "Plant supervisors say the HMI alarm drawer feels cluttered during busy runs and ask you to add a prominent red 'Clear All Alarms' button right in the persistent top header so they can silence everything with one tap.",
    prompt:
      "Should you ship a single-tap global 'Clear All Alarms' button in the persistent header?",
    feedback: {
      recommended:
        "No. A single-tap global clear lets operators accidentally dismiss active safety, interlock, or high-priority quality alarms alongside minor advisory warnings. Keep alarms grouped by severity, allow bulk acknowledgement only for explicitly selected low-severity informational advisories, and require individual inspection/acknowledgement for critical faults with audit attribution.",
      good:
        "Reducing alarm clutter through severity grouping and smart filtering addresses noise without masking real hazards.",
      bad:
        "A one-tap global clear invites normalization of deviance and destroys operator visibility into active equipment failures.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — add a single-tap 'Clear All' header button",
          good: "Immediately reduces supervisor complaints about clicking through long lists.",
          bad: "Risks silencing an active safety or quality-hold alarm unseen, leading to injury or mass scrap.",
        },
        {
          optionId: "no",
          label: "No — group by severity and restrict bulk acknowledge",
          good: "Solves clutter legitimately while keeping critical equipment faults unmissable and individually audited.",
          bad: "Takes slightly more UX design effort to distinguish advisory noise from actionable faults.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-15",
    role: "frontend_engineer",
    theme: "decision_making",
    format: "long_text",
    context:
      "Operators scan QR serial tags on machined aluminum housings before final torque testing. Roughly 5% of labels arrive smeared with cutting oil or scratched, forcing operators to leave the station or ask a lead to look up the part.",
    prompt:
      "Design the frontend scan-and-fallback workflow so undamaged tags fly through rapidly while damaged labels are recoverable accurately without encouraging typo errors.",
    feedback: {
      recommended:
        "Keep the primary path single-step: auto-focused barcode input accepts instant USB/camera scan with immediate audio+visual confirmation (green badge, part thumbnail, beep). Provide a clearly labeled 'Tag Damaged? Enter Serial' toggle that expands a large numeric/alphanumeric keypad with input masking, real-time format/check-digit validation, and a mandatory server lookup preview showing part model and last station before confirming. Log manual overrides with an optional reason code so quality teams can track which upstream printer or bath is smearing tags.",
      good:
        "Protects happy-path cycle time, prevents fat-finger serial typos via check-digit/preview confirmation, and feeds defect telemetry back upstream.",
      bad:
        "Leaves a raw unvalidated text field open next to the scan box or forces operators to type freeform serials without confirming the matched part.",
    },
  },
  {
    id: "fe-mfg-16",
    role: "frontend_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "During a design review, a plant operations VP requests two changes to a 10-inch kiosk screen: squeeze 18 live KPI cards onto one zero-scroll viewport using 10px labels, and remove browser focus rings everywhere because 'they look messy on screenshots.'",
    prompt:
      "Should you agree to remove focus rings and drop label text to 10px on the 10-inch kiosk just to fit all 18 KPIs above the fold?",
    feedback: {
      recommended:
        "No. At arm's length on a dusty factory tablet, 10px text is illegible and causes misreads, while removing focus rings breaks keyboard/barcode-wedge navigation and accessibility compliance. Propose a constructive alternative: keep the top 4–6 actionable shift KPIs large and legible above the fold, put secondary drill-downs in a clean secondary view or wallboard carousel, and style crisp high-contrast focus-visible outlines that look intentional.",
      good:
        "Respectful pushback paired with an actionable layout alternative protects operator usability without shutting down the stakeholder.",
      bad:
        "Complying silently ships an unusable screen that looks tidy in a slide deck but fails every operator on the floor.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — squeeze 18 KPIs at 10px and hide focus rings",
          good: "Satisfies the VP's slide-deck preference in the short term.",
          bad: "Creates unreadable micro-text on real hardware and removes visual confirmation for keyboard/scanner navigation.",
        },
        {
          optionId: "no",
          label: "No — push back with a prioritized KPI layout and clear focus-visible styles",
          good: "Preserves legibility, touch accuracy, and navigation clarity while still giving leadership access to every metric.",
          bad: "Requires spending 15 minutes in the review demonstrating the screen at real viewing distance on a physical tablet.",
        },
      ],
    },
  },
  {
    id: "fe-mfg-17",
    role: "frontend_engineer",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "Your plant still runs 14 fixed stations on locked-down Chrome 88 industrial panel PCs that IT refuses to update mid-quarter, alongside 25 newer Android 13 rugged tablets on the assembly floor.",
    prompt:
      "How do you allocate frontend build config, QA testing time, and feature investment between these two device tiers without doubling maintenance cost?",
    feedback: {
      recommended:
        "Define Chrome 88 in Browserslist with targeted transpilation/polyfills for core production workflows (scan, pass/fail, alarm ack) so older panel PCs never hit syntax crashes. Run automated smoke tests against Chrome 88 in CI on every PR, keep progressive visual enhancements (container queries, complex animations) strictly scoped as safe fallbacks on newer tablets, and reserve manual QA focus for touch/offline flows on the newer fleet.",
      good:
        "Keeps one shared codebase safe via automated browser-target gates while focusing engineering creativity on the forward-looking fleet.",
      bad:
        "Either drops Chrome 88 silently (breaking 14 live stations) or forces manual full-regression testing twice for every minor copy change.",
    },
  },
  {
    id: "fe-mfg-18",
    role: "frontend_engineer",
    theme: "prioritization",
    format: "long_text",
    context:
      "Your team rebuilt the preventive maintenance (PM) checklist as an offline-capable web app to replace paper binders across 6 assembly lines. Operations cannot afford unplanned downtime during the transition.",
    prompt:
      "Lay out a phased rollout plan prioritizing risk reduction, rollback readiness, and shop-floor feedback across the 6 lines.",
    feedback: {
      recommended:
        "Phase 1 (Shadow Pilot, 1 low-volume line, 1 week): run digital PM in parallel with existing paper binders to verify offline sync, glove tap targets, and cycle time with zero production risk. Phase 2 (Single-Line Cutover): switch that line fully to digital behind a feature flag with a printed emergency fallback sheet and rapid triage support during shift changes. Phase 3 (Wave Rollout, 2 lines per week): expand only after error rates, sync conflicts, and completion times meet exit criteria, preserving per-line feature flags for instant rollback.",
      good:
        "Sequences risk from lowest-impact shadow validation to gated expansion, with measurable exit criteria and instant rollback.",
      bad:
        "Big-bang cuts over all 6 lines on Monday morning and shreds paper binders immediately.",
    },
  },
  {
    id: "fe-mfg-19",
    role: "frontend_engineer",
    theme: "trade_off",
    format: "short_text",
    context:
      "Line supervisors carry rugged tablets in a noisy 85 dB plant. Right now, every minor cycle-time variance plays the same loud chime and flashes a full-screen red banner as a safety interlock trip—so supervisors started muting tablets and dismissing banners reflexively.",
    prompt:
      "What trade-off must you rebalance in the frontend alert design, and give two concrete changes you would implement?",
    feedback: {
      recommended:
        "Rebalance urgency against alert fatigue (signal-to-noise ratio). Two concrete changes: (1) stratify alert presentation by severity—reserve full-screen takeover banners and distinct harsh tones strictly for safety/line-stop faults, while routing minor variances to a non-blocking subtle badge or amber ticker; (2) suppress duplicate storm notifications via client-side grouping/throttling (e.g., '3 stations waiting for parts') so supervisors see one actionable summary instead of 15 pings.",
      good:
        "Directly addresses desensitization with tiered visual/audio affordances and intelligent notification batching.",
      bad:
        "Makes alarms even louder or adds a confirmation dialog to mute buttons without reducing false-urgency noise.",
    },
  },
  {
    id: "fe-mfg-20",
    role: "frontend_engineer",
    theme: "evaluation",
    format: "long_text",
    context:
      "One month ago you launched a redesigned Andon status and work-order dispatch UI across Assembly Wing B. Management asks whether the redesign 'actually worked' beyond positive comments from two supervisors.",
    prompt:
      "Design an evaluation framework combining quantitative frontend/operational metrics and direct shop-floor observation to answer whether the redesign succeeded.",
    feedback: {
      recommended:
        "Combine three evidence streams against pre-launch baselines: (1) Interaction & reliability metrics (time-to-acknowledge critical alarms, mis-tap/undo rate on status buttons, offline sync failure/conflict counts, p95 INP/interaction latency on actual panel PCs); (2) Operational impact (mean time to detect/respond to line stops, manual clipboard fallback frequency, barcode scan retry rate); (3) Structured floor observation (shadowing at least two shifts across night/day lighting, checking if operators still use workarounds, sticky notes, or verbal shout-outs to compensate for missing screen context). Present both wins and unresolved gaps honestly.",
      good:
        "Balances real-user frontend telemetry, plant-relevant operational KPIs, and qualitative floor checks against a real baseline.",
      bad:
        "Measures only pageviews, Lighthouse scores from a developer laptop, or an optional satisfaction survey.",
    },
  },
];
