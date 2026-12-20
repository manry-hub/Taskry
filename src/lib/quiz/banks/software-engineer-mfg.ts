import type { QuizQuestion } from "@/types/quiz";

export const SOFTWARE_ENGINEER_MFG: QuizQuestion[] = [
  {
    id: "se-mfg-01",
    role: "software_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "During the 06:00 shift handover on a busy electronics assembly line, two outgoing operators simultaneously save their end-of-shift MES handover notes on the same work-order station. One operator's note about a loose feeder calibration disappears silently because the backend performs a blind full-record overwrite.",
    prompt: "How do you handle this before the next shift change?",
    options: [
      {
        id: "a",
        label:
          "Send a plant-wide email asking operators to take turns saving handover notes five minutes apart.",
      },
      {
        id: "b",
        label:
          "Switch handover notes to an append-only log keyed by shift, station, and operator, and ship a hotfix behind a feature flag after testing with two concurrent browser tabs.",
      },
      {
        id: "c",
        label:
          "Pause the handover feature completely for a week while you redesign the entire work-order collaboration module.",
      },
    ],
    feedback: {
      recommended:
        "Option B: making handover notes append-only eliminates lost-update races immediately and preserves a clear audit trail without blocking the line.",
      good:
        "Designing for concurrent writes at the data-model level solves the root cause permanently while respecting active shift schedules.",
      bad:
        "Relying on operators to manually stagger saves fails under line pressure, and freezing shift handovers pushes critical machine warnings back onto paper scraps.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Ask operators to stagger saves manually",
          good: "Requires zero immediate code deployment.",
          bad: "Humans at shift change rush to clock out; a missed feeder warning can trigger hours of defective boards.",
        },
        {
          optionId: "b",
          label: "Convert handover notes to an append-only log",
          good: "Prevents overwrites completely, keeps timestamps and authors intact, and is safe to verify quickly.",
          bad: "Requires adjusting the handover UI to render a chronological list instead of a single editable text box.",
        },
        {
          optionId: "c",
          label: "Disable handovers for a full redesign",
          good: "Buys time to architect a broad collaboration feature.",
          bad: "Leaves the shop floor blind on machine state transitions for an entire week.",
        },
      ],
    },
  },
  {
    id: "se-mfg-02",
    role: "software_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A fixed-mount RFID gate at the end of a packaging conveyor fires 4 to 9 duplicate tag-read events every time a tote pauses momentarily near the antenna. Production totals are inflated by 30%. A teammate suggests discarding any scan that arrives within 5 seconds of the previous read on that line.",
    prompt:
      "Should you ship a blind 5-second global line debounce as the permanent fix?",
    feedback: {
      recommended:
        "No. A line-wide time debounce drops legitimate back-to-back totes during fast bursts. Deduplicate by unique EPC/serial tag ID combined with conveyor direction/state or a short per-tag sliding window.",
      good:
        "Keying deduplication on the physical item identity (EPC/serial) and reader transition state removes antenna chatter without suppressing real throughput.",
      bad:
        "Global time-window suppression silently deletes valid cartons whenever conveyor speed rises, turning an over-counting bug into an invisible under-counting bug.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — drop any read within 5 seconds on that line",
          good: "Stops duplicate inflation quickly with a tiny code change.",
          bad: "Drops real totes passing closely together and breaks traceability when two different serials clear the gate within 5 seconds.",
        },
        {
          optionId: "no",
          label: "No — deduplicate per tag ID and entry/exit event",
          good: "Handles paused totes accurately while counting rapid consecutive items faithfully.",
          bad: "Requires storing recent per-tag state (e.g., in-memory TTL cache or reader session ID) and handling edge cases like rework loops.",
        },
      ],
    },
  },
  {
    id: "se-mfg-03",
    role: "software_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your plant plans to connect six stamping presses, two heat-treat ovens, and a vision inspection cell to the MES and a new analytics warehouse. Today, every consuming app opens its own direct polling script against each PLC's vendor protocol.",
    prompt:
      "In 2–3 sentences, explain the integration pattern you would introduce so adding the next consumer or machine does not multiply point-to-point scripts.",
    feedback: {
      recommended:
        "Introduce a lightweight edge gateway layer that translates vendor PLC protocols into a normalized MQTT/Unified Namespace topic hierarchy (e.g., plant/line/asset/metric) with clear schemas. Consumers subscribe to the broker instead of hitting PLCs directly, protecting legacy controllers from connection exhaustion.",
      good:
        "Decoupling PLC polling from downstream consumers reduces controller load, standardizes tag naming once, and turns new dashboards or MES listeners into simple subscriptions.",
      bad:
        "Letting every app open direct PLC sockets risks crashing aging controllers, scatters scaling/unit conversions across repos, and makes every hardware swap painful.",
    },
  },
  {
    id: "se-mfg-04",
    role: "software_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "You need to migrate the lot-and-serial traceability tables of an active MES supporting a regulated medical-device assembly line. The plant runs 24/6 with a single 4-hour Sunday maintenance window. Auditors require unbroken forward and backward genealogy (which raw material lot entered which finished serial) with zero orphaned records.",
    prompt:
      "Outline your risk assessment and zero-data-loss migration plan, covering schema changes, verification, cutover, and rollback.",
    feedback: {
      recommended:
        "Use an expand-and-contract migration: add the new tables/columns alongside the legacy ones, dual-write new scan events transactionally, and backfill historical genealogy in throttled batches outside peak shift hours. Reconcile row counts, checksums, and random end-to-end lot-to-serial trace queries (forward and backward) against a production clone. Practice the cutover and fallback switch in staging, run the Sunday window with read-only validation gates before resuming Line 1, and keep the old schema read-only until QA signs off post-audit.",
      good:
        "Treating regulated genealogy as immutable audit evidence ensures continuous compliance and gives the floor a fast, low-risk path back if anomalies appear.",
      bad:
        "Running a single destructive in-place ALTER/rewrite during the 4-hour window risks blowing past Sunday downtime, corrupting device history records (DHR), and halting shipments.",
    },
  },
  {
    id: "se-mfg-05",
    role: "software_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Shop-floor tablets used by material handlers frequently lose Wi-Fi in steel racking bays. When a tablet reconnects, it syncs queued work-order completions and scrap-count adjustments back to the MES server. Occasionally two operators record scrap against the same tote while offline.",
    prompt: "Which conflict-resolution strategy is safest for inventory and scrap sync?",
    options: [
      {
        id: "a",
        label:
          "Last-write-wins using the tablet's local wall-clock timestamp.",
      },
      {
        id: "b",
        label:
          "Model completions and scrap adjustments as immutable delta events with client-generated idempotency keys, and flag negative-balance or duplicate-completion anomalies for supervisor review.",
      },
      {
        id: "c",
        label:
          "Block offline writes completely so operators must walk back to a Wi-Fi dead-zone boundary to submit each scan.",
      },
    ],
    feedback: {
      recommended:
        "Option B: immutable delta events with idempotency keys preserve both operators' observations, avoid clock-skew bugs, and surface true physical discrepancies cleanly.",
      good:
        "Additive event logs match real shop-floor reality better than overwriting absolute counts, and exception queues keep production moving.",
      bad:
        "Last-write-wins silently erases real scrap events (especially with drifting tablet clocks), while blocking offline work cripples handler productivity.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Last-write-wins by tablet timestamp",
          good: "Trivial to implement on a single mutable quantity column.",
          bad: "Erases the first operator's scrap count silently and breaks when a tablet's NTP clock drifts.",
        },
        {
          optionId: "b",
          label: "Immutable delta events with idempotency keys",
          good: "Prevents silent loss, handles retries safely, and routes impossible states (e.g., scrap > issued qty) to a human check.",
          bad: "Requires an exception-review view and careful client-side UUID generation per action.",
        },
        {
          optionId: "c",
          label: "Disallow offline writes entirely",
          good: "Guarantees strong consistency on the server.",
          bad: "Forces handlers to abandon material carts and walk to Wi-Fi hotspots for every scan, causing workarounds on paper.",
        },
      ],
    },
  },
  {
    id: "se-mfg-06",
    role: "software_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "During morning production, a senior engineer notices that the SQL view backing the plant's OEE dashboard double-counts micro-stoppages during changeover. Without running it by staging or letting the plant analytics lead know, they alter the view directly in production so the 09:00 management standup shows cleaner numbers.",
    prompt:
      "Is it acceptable to let this direct production view edit slide because the math fix was right?",
    feedback: {
      recommended:
        "No. Even when the formula is correct, unreviewed mid-shift edits to shared OEE definitions break reproducibility across historical reports and bypass peer review. Codify the fix in version control, validate against raw machine logs, and communicate the metric change to stakeholders.",
      good:
        "Holding senior engineers to the same change-control and communication bar builds trust in plant KPIs and prevents invisible metric drift.",
      bad:
        "Tolerating silent live SQL edits encourages tribal knowledge and makes supervisors question why yesterday's exported spreadsheet no longer matches today's dashboard.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — accept it since the OEE formula improved",
          good: "Fixes the visible number before the morning standup without ceremony.",
          bad: "Normalizes unversioned production mutations and breaks auditability when managers compare week-over-week trends.",
        },
        {
          optionId: "no",
          label: "No — require version control, verification, and stakeholder notice",
          good: "Preserves a single source of truth, lets everyone understand the retroactive shift in numbers, and prevents copy-cat hotfixes.",
          bad: "Means addressing the issue candidly with a respected senior teammate and back-porting the SQL into git.",
        },
      ],
    },
  },
  {
    id: "se-mfg-07",
    role: "software_engineer",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "You have one sprint week before a quarterly physical inventory count. Two requests compete for your time: (1) adding dead-letter queues, automated retries, and a nightly discrepancy report to the MES-to-ERP goods-receipt sync, or (2) adding animated 3D machine gauges to the executive lobby OEE wallboard.",
    prompt:
      "Which work do you fund this week, and what concrete operational risk does it eliminate?",
    feedback: {
      recommended:
        "Fund the MES-to-ERP sync hardening. Silent dropped goods-receipt messages create phantom stock discrepancies that delay shipment commitments, force manual cycle counts, and stall financial close during the quarterly inventory audit. The 3D lobby gauges carry zero operational impact.",
      good:
        "Prioritizing transactional integrity right before an inventory audit protects real supply-chain and accounting accuracy.",
      bad:
        "Polishing executive visuals while the ERP bridge drops messages leaves warehouse teams reconciling thousands of missing serials by hand at quarter-end.",
    },
  },
  {
    id: "se-mfg-08",
    role: "software_engineer",
    theme: "prioritization",
    format: "long_text",
    context:
      "Your plant-software team can only complete two items before next week's customer audit. Three items sit at the top of the backlog: (1) rotating TLS certificates expiring in 5 days on 18 shop-floor thermal barcode-label printers, (2) fixing an intermittent BOM revision mismatch where Line 3 occasionally prints instructions for the previous revision after an ECO, and (3) building a new predictive-maintenance vibration trend chart requested by Reliability Engineering.",
    prompt:
      "Rank all three items, justify your ordering using safety/quality/deadline impact, and describe what interim containment you apply to anything deferred.",
    feedback: {
      recommended:
        "Rank (1) printer TLS certificate rotation first because expiry in 5 days will halt shipping/work-order labeling across the plant; (2) Line 3 BOM revision mismatch second because building units to an obsolete revision causes scrap, rework, and an automatic customer-audit finding. Defer (3) the vibration chart until post-audit, keeping existing manual/PLC threshold alarms active as containment. If item (2) cannot be fully fixed in time, add a mandatory barcode scan-check verifying ECO revision before Line 3 starts a batch.",
      good:
        "Sequencing by hard outage deadline, product-quality/compliance exposure, and customer-audit impact keeps the plant shipping and audit-ready.",
      bad:
        "Starting a greenfield analytics chart while label printers are about to go offline or operators build against stale BOM revisions invites an avoidable line stoppage.",
    },
  },
  {
    id: "se-mfg-09",
    role: "software_engineer",
    theme: "trade_off",
    format: "single_choice",
    context:
      "A high-speed bottling line emits 45 PLC sensor tags every 100 ms (450 rows/sec). Storing every raw sample indefinitely in your primary relational OLTP database has slowed work-order lookups and pushed disk growth past 80 GB/month. Reliability engineers only inspect raw 100 ms traces around faults, while operations wants 2-year trend charts.",
    prompt: "Which storage architecture strikes the best trade-off?",
    options: [
      {
        id: "a",
        label:
          "Drop 95% of incoming samples at the edge so only 10-second averages are ever kept.",
      },
      {
        id: "b",
        label:
          "Keep transactional MES data in the OLTP database, stream telemetry to a dedicated time-series store with hot raw retention (e.g., 14 days) plus permanent 1-minute rollups, and archive raw windows automatically whenever a fault/stoppage triggers.",
      },
      {
        id: "c",
        label:
          "Provision a much larger SSD volume on the primary OLTP database and keep appending raw 100 ms rows into the same instance.",
      },
    ],
    feedback: {
      recommended:
        "Option B: separating OLTP from time-series telemetry with tiered retention protects shop-floor responsiveness while preserving high-resolution fault diagnostics and long-term trends.",
      good:
        "Matching data resolution to real diagnostic usage controls storage cost without sacrificing root-cause evidence during machine failures.",
      bad:
        "Throwing away all raw bursts blinds engineers during brief servo spikes, while bloating the MES OLTP database hurts every operator scan.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Keep only 10-second averages everywhere",
          good: "Immediately shrinks storage and ingestion volume.",
          bad: "Hides sub-second pressure spikes, jam signatures, and valve chatter that reliability engineers need to diagnose faults.",
        },
        {
          optionId: "b",
          label: "Separate time-series store with tiered retention and fault snapshots",
          good: "Keeps MES work orders fast, retains high-res diagnostics where failures happen, and scales trend queries cleanly.",
          bad: "Adds one additional data store and retention-policy job to operate.",
        },
        {
          optionId: "c",
          label: "Expand disk on the primary OLTP database",
          good: "Requires no architectural refactoring this quarter.",
          bad: "Index bloat, vacuum pressure, and backup times continue degrading critical floor transactions every month.",
        },
      ],
    },
  },
  {
    id: "se-mfg-10",
    role: "software_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "A vendor demos a low-code MES station plugin on a laptop in a quiet conference room. The UI looks modern, drag-and-drop configuration is fast, and the sales deck highlights cloud-first dashboards. Your team has not yet tested it with thick cut-resistant gloves, keyboard-wedge barcode scanners, intermittent Wi-Fi, or ERP rollback errors.",
    prompt:
      "Would you approve a plant-wide purchase based primarily on the vendor's conference-room demo?",
    feedback: {
      recommended:
        "No. Run a timeboxed shadow pilot on one actual station using real gloves, real worn labels, simulated network drops, and failed ERP postings before committing to a site license.",
      good:
        "Evaluating industrial software under genuine floor ergonomics and failure modes catches costly adoption blockers while you still have vendor leverage.",
      bad:
        "Buying off a polished laptop demo frequently leads to tiny tap targets operators cannot press, broken scanner focus traps, and manual reconciliation nightmares.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — approve based on the demo and roadmap",
          good: "Speeds up procurement paperwork on paper.",
          bad: "Transfers every integration, ergonomic, and offline-resilience risk onto your team after the contract is signed.",
        },
        {
          optionId: "no",
          label: "No — run a real-station pilot under floor conditions first",
          good: "Surfaces glove usability, scanner throughput, and ERP failure handling directly with operators.",
          bad: "Delays contract signature by 2–3 weeks to execute the pilot and review findings.",
        },
      ],
    },
  },
  {
    id: "se-mfg-11",
    role: "software_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "A mid-run Engineering Change Order (ECO) replaces a capacitor in the Bill of Materials (BOM) for a power-supply board. Four hundred units are currently open in a single MES work order: 180 have already passed wave solder with the old part, and 220 have not started.",
    prompt:
      "In 2–3 sentences, explain how your MES software should handle the ECO cut-in without breaking serial traceability.",
    feedback: {
      recommended:
        "Never mutate the BOM retroactively on units already consumed. Split the active work order at the clean boundary (or enforce serial-based effectivity): lock the 180 soldered serials to Revision A with their actual consumed lot, and release the remaining 220 unstarted units under Revision B with updated kitting instructions and pick checks.",
      good:
        "Effectivity-based splitting preserves exact as-built genealogy for both recalls and warranty analysis while letting production continue smoothly.",
      bad:
        "Overwriting the active work order's BOM in place corrupts the component history of the first 180 boards and can cause inspectors to reject valid units.",
    },
  },
  {
    id: "se-mfg-12",
    role: "software_engineer",
    theme: "problem_solving",
    format: "long_text",
    context:
      "At month-end close, finance reports that 142 finished pallets recorded as 'Complete' in the MES never posted to SAP ERP. The integration middleware logs show intermittent HTTP 504 timeouts followed by no retries, and the MES UI displayed a green toast to operators anyway because the ERP call ran fire-and-forget.",
    prompt:
      "Describe how you would reconcile the 142 missing pallets safely today and redesign the MES-to-ERP posting pipeline so this cannot silently recur.",
    feedback: {
      recommended:
        "For immediate recovery, export the 142 pallet IDs with exact completion timestamps, quantities, and lots; cross-check against SAP movement logs to confirm none posted partially; then replay them sequentially using unique external document IDs (idempotency keys) and have warehouse/finance verify balances. For the permanent fix, replace fire-and-forget calls with a transactional outbox table inside the MES DB, a background worker with exponential backoff, a dead-letter queue with alerting, and a scheduled daily MES-vs-ERP reconciliation report that flags unmatched counts before month-end.",
      good:
        "Separating idempotent recovery from durable outbox engineering restores accurate financial inventory and eliminates silent data loss permanently.",
      bad:
        "Blindly re-running raw POST requests risks double-posting pallets that actually succeeded before timing out, while keeping fire-and-forget calls guarantees another close crisis next month.",
    },
  },
  {
    id: "se-mfg-13",
    role: "software_engineer",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your company just acquired two regional plants. All three factories track defects, but Plant A uses 12 free-text reason notes, Plant B uses a 400-code spreadsheet, and Plant C uses 85 PLC fault IDs. Leadership wants consolidated cross-plant Pareto charts without forcing immediate retraining on every floor.",
    prompt: "Which taxonomy architecture scales best across the three plants?",
    options: [
      {
        id: "a",
        label:
          "Force all three plants onto Plant B's 400-code list on day one and reject any legacy code.",
      },
      {
        id: "b",
        label:
          "Introduce a concise canonical defect taxonomy (e.g., category → failure mode) at the corporate analytics layer and maintain versioned mapping tables from each plant's native codes, allowing local UIs to migrate gradually.",
      },
      {
        id: "c",
        label:
          "Keep all three defect schemas completely isolated and paste static screenshots into a monthly slide deck.",
      },
    ],
    feedback: {
      recommended:
        "Option B: a canonical corporate hierarchy backed by per-plant mapping tables gives leadership comparable Pareto charts immediately while protecting floor speed during the transition.",
      good:
        "Separating local operator vocabulary from standardized analytical grouping avoids big-bang retraining disruption and preserves historical comparisons.",
      bad:
        "Forcing 400 unfamiliar codes onto fast lines triggers 'other/misc' spam that ruins data quality, while manual screenshots block real-time problem solving.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Mandate Plant B's 400 codes across all sites immediately",
          good: "Produces a single table schema quickly.",
          bad: "Overwhelms operators on Plants A and C, causing arbitrary selections and slow line cycles.",
        },
        {
          optionId: "b",
          label: "Canonical taxonomy plus per-plant versioned mapping tables",
          good: "Delivers immediate apples-to-apples reporting while letting each site adopt the standard cleanly over time.",
          bad: "Requires periodic governance for unmapped or newly added local defect codes.",
        },
        {
          optionId: "c",
          label: "Leave schemas siloed with manual slide decks",
          good: "Avoids any data-engineering work up front.",
          bad: "Prevents cross-plant root-cause drilling and wastes engineering hours rebuilding slides every month.",
        },
      ],
    },
  },
  {
    id: "se-mfg-14",
    role: "software_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A team built a prototype predictive-maintenance service that streams spindle vibration readings from 20 CNC mills. They propose wiring the service directly to a PLC stop-bit so any machine exceeding a fixed RMS vibration threshold halts automatically mid-cut to prevent bearing damage.",
    prompt:
      "Would you enable automatic mid-cut machine halts from this software rule right away?",
    feedback: {
      recommended:
        "No. Halting a CNC spindle mid-cut via an unvalidated software threshold risks scrapping expensive parts, breaking tooling, or causing unsafe mechanical shock—and false positives will quickly kill operator trust. Start in shadow/advisory mode, validate precision/recall with maintenance engineers, and restrict automatic stops to hard safety interlocks on the PLC itself.",
      good:
        "Keeping life-safety and hard-stop interlocks in deterministic PLC hardware while validating ML/software alerts in advisory mode prevents costly false stops.",
      bad:
        "Giving a newly deployed network service direct stop authority introduces nuisance trips, damaged workpieces, and pressure to unplug the entire system.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — auto-halt spindles when the RMS threshold trips",
          good: "Promises immediate protection against sudden bearing runaway if the signal is flawless.",
          bad: "A single noisy sensor, coolant hit, or hard-alloy roughing pass can snap cutters and ruin high-value aerospace or automotive parts.",
        },
        {
          optionId: "no",
          label: "No — run in advisory alert mode and validate false-positive rates first",
          good: "Builds empirical confidence with maintenance techs, preserves part quality, and respects OT safety boundaries.",
          bad: "Leaves bearing-protection reaction dependent on human response until the alert model is proven.",
        },
      ],
    },
  },
  {
    id: "se-mfg-15",
    role: "software_engineer",
    theme: "decision_making",
    format: "short_text",
    context:
      "You are integrating 120 injection molding machines via OPC-UA. Currently the collector polls 30 tags per machine every 250 ms, even though cycle-complete signals change roughly once every 40 seconds. Network CPU on the older machine PLCs is spiking.",
    prompt:
      "In 2–3 sentences, explain how switching from aggressive polling to OPC-UA subscriptions (report-by-exception) with a deadband and heartbeat solves this safely.",
    feedback: {
      recommended:
        "Replace tight polling with OPC-UA MonitoredItem subscriptions so machines push discrete events (cycle-complete, alarm, mode) only on change, and apply deadbands on noisy analog tags (temperature/pressure) to filter micro-jitter. Pair that with a lightweight watchdog/heartbeat tag (e.g., every 10–30 s) so silence from a healthy steady machine is clearly distinguished from a dead connection.",
      good:
        "Report-by-exception slashes PLC CPU and network chatter while the heartbeat guarantees you still detect disconnected machines quickly.",
      bad:
        "Continuous fast polling wastes bandwidth on unchanged values and can starve real-time machine-control scans, while pure silence without a heartbeat masks offline presses.",
    },
  },
  {
    id: "se-mfg-16",
    role: "software_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "Six weeks after launching your new MES changeover-tracking module, you discover that Line 2 supervisors still record changeover durations in a personal Excel sheet and copy totals into the MES at the end of the shift. Upper management wants you to disable Excel access and mandate strict app compliance.",
    prompt:
      "How do you approach the supervisors and management to uncover the root cause and earn genuine adoption on the floor?",
    feedback: {
      recommended:
        "Go to Line 2 during an actual changeover and shadow the supervisor without judgment. Look for friction causing the shadow Excel sheet—extra clicks, missing sub-reason codes, glare/glove issues, lost state on timeout, or distrust in how the data is used by leadership. Share concrete observations with management instead of blaming operators, ship the highest-impact usability fixes quickly with Line 2 as co-designers, and agree on a clear cutover date once the MES is genuinely faster and more reliable than Excel.",
      good:
        "Shadow spreadsheets are almost always a usability or trust signal, not rebellion. Observing the work firsthand turns skeptical supervisors into advocates.",
      bad:
        "Banning Excel by mandate forces data entry into batch guesswork at shift end, destroying timestamp accuracy and poisoning engineering's relationship with the shop floor.",
    },
  },
  {
    id: "se-mfg-17",
    role: "software_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Before peak holiday manufacturing, you have a fixed $12,000 plant IT hardware budget. Warehouse picking currently uses consumer-grade Android tablets mounted in foam cases; batteries die at hour 6 of an 8-hour shift and screens crack monthly. Meanwhile, existing corded barcode scanners still read 99.4% of labels reliably.",
    prompt: "Where do you allocate the hardware budget first?",
    options: [
      {
        id: "a",
        label:
          "Buy top-of-the-line 2D imaging scanners for every station while keeping the failing consumer tablets.",
      },
      {
        id: "b",
        label:
          "Replace the highest-failure consumer tablets with industrial hot-swappable-battery units and spare cradles, leaving reliable corded scanners in place.",
      },
      {
        id: "c",
        label:
          "Split the budget equally across a few new scanners, a few tablets, and a 75-inch TV for the breakroom.",
      },
    ],
    feedback: {
      recommended:
        "Option B: eliminating mid-shift dead tablets and broken mounts removes the biggest daily interruption while preserving scanners that already hit 99.4% read accuracy.",
      good:
        "Targeting the binding operational bottleneck maximizes uptime per dollar and keeps spare batteries circulating smoothly across shifts.",
      bad:
        "Upgrading a 99.4%-accurate component or spreading funds thinly leaves operators hunting for chargers and sharing dead tablets during peak demand.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Upgrade corded scanners first",
          good: "Slightly improves scan speed on damaged barcodes.",
          bad: "A fast scanner plugged into a dead or cracked tablet still stops the picking cart completely.",
        },
        {
          optionId: "b",
          label: "Invest in industrial tablets with hot-swappable batteries",
          good: "Solves the exact 6-hour battery failure and monthly breakage cost right before peak volume.",
          bad: "Leaves older corded scanners in service until the next budget cycle.",
        },
        {
          optionId: "c",
          label: "Spread budget thinly across mixed items and a TV",
          good: "Gives multiple teams a small visible purchase.",
          bad: "Fails to standardize spare parts and leaves peak-shift dead-tablet outages unresolved.",
        },
      ],
    },
  },
  {
    id: "se-mfg-18",
    role: "software_engineer",
    theme: "prioritization",
    format: "yes_no",
    context:
      "Line 4 packs 900 units per shift. Operators report that after each barcode scan, the MES screen blocks for 4 seconds waiting for a synchronous label-history lookup before accepting the next scan—costing about an hour of cumulative operator wait time per shift. A corporate stakeholder asks you to spend this sprint building a dark-mode toggle for the manager portal instead.",
    prompt:
      "Should you defer the 4-second scan-blocking fix to ship the corporate dark-mode toggle first?",
    feedback: {
      recommended:
        "No. Saving 4 seconds per unit across 900 units/shift directly recovers ~60 minutes of daily operator time and eliminates frustrating double-scans. Communicate the quantified throughput cost clearly and schedule dark mode after the line bottleneck is fixed.",
      good:
        "Quantifying cycle-time waste in operator minutes and units per shift gives stakeholders an easy, objective prioritization decision.",
      bad:
        "Trading an hour per shift of real factory-floor drag for a cosmetic preference erodes operator confidence in IT and directly caps line output.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — ship dark mode for corporate first",
          good: "Satisfies a visible stakeholder preference quickly.",
          bad: "Costs roughly an hour of line time every single shift and encourages operators to bypass or double-scan units.",
        },
        {
          optionId: "no",
          label: "No — fix the 4-second scan bottleneck before cosmetic work",
          good: "Delivers measurable daily throughput gain and reduces operator fatigue immediately.",
          bad: "Requires telling a corporate stakeholder 'not this sprint' backed by concrete shift-loss numbers.",
        },
      ],
    },
  },
  {
    id: "se-mfg-19",
    role: "software_engineer",
    theme: "trade_off",
    format: "short_text",
    context:
      "A high-speed pharmaceutical-grade packaging line applies and verifies 180 serialized barcodes per minute (one every 333 ms). Round-tripping every unit to the central corporate database across a WAN adds occasional 600 ms spikes that trip the reject diverter on good boxes.",
    prompt:
      "In 2–3 sentences, explain how you would trade off strict global uniqueness checks for deterministic line speed without allowing duplicate serials.",
    feedback: {
      recommended:
        "Pre-allocate disjoint serial-number ranges (blocks) from the central server to the local edge line controller before each batch starts. The edge controller validates format, duplicates, and sequence locally in sub-millisecond time while streaming committed serials asynchronously back to corporate for global audit and recall readiness.",
      good:
        "Leased serial blocks preserve mathematical global uniqueness while guaranteeing deterministic, WAN-independent line speed.",
      bad:
        "Blocking a 180-unit/minute conveyor on a WAN round-trip turns minor ISP jitter into false rejects and lost line efficiency, while skipping uniqueness checks entirely breaks serialization compliance.",
    },
  },
  {
    id: "se-mfg-20",
    role: "software_engineer",
    theme: "evaluation",
    format: "long_text",
    context:
      "One month after launching a new automated OEE dashboard, plant managers report they no longer trust it because its reported unplanned downtime on Line 1 is consistently 42 minutes higher per shift than the line supervisor's manual tally sheet.",
    prompt:
      "Outline how you would evaluate this discrepancy objectively, decide whether the dashboard or manual process needs adjustment, and establish ongoing trust in the metric.",
    feedback: {
      recommended:
        "Pull one specific shift where the 42-minute gap occurred and align both timelines minute by minute. Inspect how micro-stoppages (<2 minutes), planned breaks, lunch overrides, and changeover windows are classified in the PLC state machine versus how the supervisor records them manually. Check for edge artifacts like sensor flicker, clock drift between the PLC and MES, or missing 'idle—no order' reason codes. Fix any genuine data bugs, publish a plain-English OEE definition sheet co-signed by Operations and Engineering (stating whether micro-stops count toward availability), and add a weekly automated data-quality check flagging uncategorized downtime above a threshold.",
      good:
        "Treating a KPI disagreement as an empirical alignment exercise—rather than assuming humans or sensors are always right—builds durable cross-team trust in OEE.",
      bad:
        "Tweaking dashboard filters just to match manual paper numbers hides real micro-stoppage losses, while dismissing the supervisor's tally without checking PLC edge cases leaves silent sensor errors in production.",
    },
  },
];
