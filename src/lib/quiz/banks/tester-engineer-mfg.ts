import type { QuizQuestion } from "@/types/quiz";

export const TESTER_ENGINEER_MFG: QuizQuestion[] = [
  {
    id: "qa-mfg-01",
    role: "tester_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "You are validating an MES patch during a 15-minute shift changeover between 2nd and 3rd shift on an automotive stamping line. Halfway through your smoke checklist, the incoming shift supervisor asks to resume press cycle logging immediately because a downstream assembly buffer has only 20 minutes of blanks left. Your work-order dispatch test passed, but the operator badge-handoff check has not run yet.",
    prompt:
      "How do you proceed with the MES release validation during the changeover?",
    options: [
      {
        id: "a",
        label:
          "Release the line immediately and skip the badge-handoff test until the next planned weekend shutdown.",
      },
      {
        id: "b",
        label:
          "Hold the line until every regression test in the full MES release suite completes, even if the downstream buffer runs dry.",
      },
      {
        id: "c",
        label:
          "Run the 3-minute badge-handoff check on one live handoff pair, confirm clean rollback readiness, and allow a monitored pilot restart on Line 1 while completing residual checks.",
      },
    ],
    feedback: {
      recommended:
        "Choose option c. A rapid targeted badge-handoff check plus rollback readiness protects labor traceability and scrap attribution without starving downstream assembly unnecessarily.",
      good: "Focusing on the single unverified high-risk handoff check with a monitored restart balances plant throughput with audit-grade traceability across shifts.",
      bad: "Skipping shift-handoff validation risks misattributed scrap and payroll errors for the entire shift, while running an unrelated full suite during a live changeover ignores buffer urgency.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Release the line immediately and skip the badge-handoff test until the next planned weekend shutdown.",
          good: "Prevents any immediate downtime risk to the downstream assembly buffer.",
          bad: "Risks orphaned operator sessions, wrong scrap attribution, and IATF 16949 traceability gaps across the entire third shift.",
        },
        {
          optionId: "b",
          label:
            "Hold the line until every regression test in the full MES release suite completes, even if the downstream buffer runs dry.",
          good: "Maximizes assurance that no untested MES workflow breaks after restart.",
          bad: "Causes avoidable line starvation and lost OEE by running low-risk tests inside a 15-minute changeover window.",
        },
        {
          optionId: "c",
          label:
            "Run the 3-minute badge-handoff check on one live handoff pair, confirm clean rollback readiness, and allow a monitored pilot restart on Line 1 while completing residual checks.",
          good: "Verifies the exact untested shift-boundary risk quickly and keeps a fast rollback path open if anomalies appear.",
          bad: "Requires tight coordination with the shift supervisor and active log monitoring during the first 15 minutes of production.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-02",
    role: "tester_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Your team is rolling out a firmware and driver update for fixed-mount 2D direct-part-mark (DPM) barcode scanners reading laser-etched aluminum castings. Because the spare scanner rig in the QA lab is awaiting a replacement cable, a developer suggests validating the entire release using software-injected UTF-8 scan strings over TCP sockets.",
    prompt:
      "Should you approve releasing the DPM scanner driver update based solely on software-injected scan mocks?",
    feedback: {
      recommended:
        "No. Software-injected strings miss hardware-level issues such as glare sensitivity, partial reads, GS1 control-character framing, baud/timing truncation, and trigger-bounce duplicates.",
      good: "Insisting on hardware-in-the-loop (HIL) validation—using either a borrowed line-side spare or waiting for the rig cable—catches real optical and serial-framing failures before they halt a conveyor.",
      bad: "Approving a scanner driver on clean TCP mock strings assumes the physical reader behaves identically to a synthetic payload, which frequently fails under oil mist, curved metal glare, and conveyor speed.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Keeps the release schedule on track when the lab rig cable is delayed.",
          bad: "Exposes the line to silent scan truncation, dropped FNC1 delimiters, duplicate trigger reads, or complete read-rate collapse on shiny castings.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Protects line uptime and part-level traceability by requiring real optical/electrical signal verification before deployment.",
          bad: "Requires short-term coordination to borrow a spare physical scanner or defer the driver rollout until HIL hardware is ready.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-03",
    role: "tester_engineer",
    theme: "strategic_thinking",
    format: "long_text",
    context:
      "A tier-1 medical device manufacturer plans to modernize lot-recall traceability across three systems: shop-floor MES (unit assembly and rework), corporate ERP (supplier raw-material lots), and warehouse WMS (mixed-pallet shipping). Today, mock recalls take 18 hours of manual SQL pulls and spreadsheet merges, well above the 4-hour regulatory target.",
    prompt:
      "Outline a multi-quarter QA strategy to continuously validate end-to-end forward and backward lot-recall traceability across MES, ERP, and WMS.",
    feedback: {
      recommended:
        "Establish a golden synthetic genealogy dataset covering splits, merges, rework, scrap, partial returns, and mixed pallets; automate contract and reconciliation tests at every system handoff; and run timed automated mock-recall drills every release cycle with explicit completeness and SLA thresholds.",
      good: "A strong strategy treats traceability as an end-to-end data-integrity pipeline, pairs automated API/event checks with realistic shop-floor exceptions (rework loops, co-mingled totes), and tracks mean time to trace alongside orphan-record rate.",
      bad: "Weak strategies test each system in isolation, omit edge cases like rework/split lots or partial scrap, or rely on a single annual manual mock recall right before an external audit.",
    },
  },
  {
    id: "qa-mfg-04",
    role: "tester_engineer",
    theme: "risk_assessment",
    format: "single_choice",
    context:
      "Forklift-mounted rugged tablets in a -20°C cold-storage high-bay warehouse lose Wi-Fi connectivity for 15–90 seconds whenever drivers enter steel-racked dead zones in aisles 14–19. The new WMS client adds local IndexedDB queueing for put-away and lot-consumption scans, and developers verified offline mode by clicking Chrome DevTools 'Offline'.",
    prompt:
      "Which test approach best mitigates the real-world risk of this offline queueing release?",
    options: [
      {
        id: "a",
        label:
          "Accept the DevTools 'Offline' check and deploy to all three cold-storage buildings, monitoring support tickets during week one.",
      },
      {
        id: "b",
        label:
          "Execute physical walk/drive tests in aisles 14–19 with throttled captive roaming, sudden packet drop mid-POST, duplicate retry replay, and two operators scanning the same pallet while disconnected.",
      },
      {
        id: "c",
        label:
          "Simulate 100% network disconnect for 4 hours inside the QA office using airplane mode on a single desktop browser.",
      },
    ],
    feedback: {
      recommended:
        "Choose option b. Cold-storage dead zones cause asymmetric brownouts, half-open TCP requests, AP roaming flaps, and multi-operator inventory conflicts that clean browser offline toggles never reproduce.",
      good: "Testing in the actual RF environment with mid-request drops, idempotency checks, and concurrent disconnected scans exposes ghost inventory and duplicate consumption bugs before rollout.",
      bad: "Clean offline toggles miss the hardest failure mode in manufacturing Wi-Fi: flaky connectivity where the server commits a transaction right as the tablet times out and queues a retry.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Accept the DevTools 'Offline' check and deploy to all three cold-storage buildings, monitoring support tickets during week one.",
          good: "Fastest deployment path with minimal upfront test labor.",
          bad: "High risk of silent double-deducted inventory, stuck sync queues, and misplaced frozen pallets across all three buildings.",
        },
        {
          optionId: "b",
          label:
            "Execute physical walk/drive tests in aisles 14–19 with throttled captive roaming, sudden packet drop mid-POST, duplicate retry replay, and two operators scanning the same pallet while disconnected.",
          good: "Directly tests RF handoff jitter, idempotency keys, and conflict resolution in the real warehouse topology.",
          bad: "Takes dedicated floor time in cold-storage PPE and coordination with warehouse leads.",
        },
        {
          optionId: "c",
          label:
            "Simulate 100% network disconnect for 4 hours inside the QA office using airplane mode on a single desktop browser.",
          good: "Verifies basic local queue persistence capacity over extended outages.",
          bad: "Completely misses AP roaming flaps, half-open POST timeouts, and multi-device concurrency conflicts.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-05",
    role: "tester_engineer",
    theme: "decision_making",
    format: "yes_no",
    context:
      "A backend engineer refactored the Statistical Process Control (SPC) module from JavaScript IEEE-754 floating-point math to fixed-precision Decimal arithmetic. When replaying last quarter's injection-molding cavity-pressure dataset, 12 lots show a Cpk shift of up to 0.04, pushing two previously borderline 'pass' lots below the 1.33 customer spec limit.",
    prompt:
      "Should you sign off on the SPC refactoring fix solely because unit tests pass and Decimal math is mathematically 'more exact'?",
    feedback: {
      recommended:
        "No. Before signing off, you must verify the rounding policy (half-up vs. banker's rounding), confirm agreement with Quality Engineering and customer spec sheets, and assess disposition/impact on the two historical lots that flipped across 1.33.",
      good: "Treating a Cpk boundary shift as a quality-system event ensures rounding rules match ISO/customer agreements and prevents unreviewed retroactive non-conformance surprises.",
      bad: "Blindly approving precision changes in SPC software without reconciling historical threshold crossings can trigger unexpected lot holds, audit findings, or silent spec mismatches.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Eliminates binary floating-point representation bugs going forward.",
          bad: "Ignores the business and compliance impact on lots sitting at the 1.33 acceptance boundary and leaves rounding-mode policy unverified.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Triggers a documented reconciliation with Quality Engineering and confirms exact rounding rules against reference spreadsheets or Minitab output.",
          bad: "Temporarily delays deployment of the refactor until the two boundary lots and rounding spec are reviewed.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-06",
    role: "tester_engineer",
    theme: "leadership",
    format: "short_text",
    context:
      "An external IATF 16949 surveillance auditor arrives in 3 days. Your plant needs verified screenshots and logs proving that failed end-of-line electrical tests automatically lock out parts from shipping. Junior QA analysts and line operators are stressed and rushing through the evidence checklist while hitting hourly output targets.",
    prompt:
      "How do you lead the evidence-verification huddle so the team produces defensible audit proof without disrupting production?",
    feedback: {
      recommended:
        "Run a focused 15-minute pre-shift huddle assigning each analyst a single workstation during scheduled break/changeover windows, supply a standard golden-reject sample with exact evidence fields (timestamp, lot ID, user badge, lockout state), and review the first captured record live for completeness.",
      good: "Clear role assignment, standardized reject fixtures, and live spot-checking remove guesswork, protect operator pacing, and produce traceable audit artifacts on the first pass.",
      bad: "Sending anxious staff onto active lines without standardized fixtures or timing windows produces inconsistent screenshots, slows cycle times, and risks incomplete audit evidence.",
    },
  },
  {
    id: "qa-mfg-07",
    role: "tester_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Your QA team has only 6 hours of access to the shared industrial thermal-transfer label printer rig before a European packaging line upgrade. You have three pending test areas: (1) GS1-128 AI length/check-digit rules with Unicode customer diacritics, (2) printer ribbon-out / head-open recovery without skipping or duplicating serial numbers, and (3) cosmetic 2px logo padding adjustments on pallet placards.",
    prompt:
      "How should you allocate the 6 hours on the physical printer rig?",
    options: [
      {
        id: "a",
        label:
          "Split the 6 hours evenly—2 hours each—so every ticket gets equal hardware lab time.",
      },
      {
        id: "b",
        label:
          "Spend 3 hours on ribbon-out/head-open serial recovery, 2.5 hours on GS1-128 check digits and Unicode diacritics scanned by real handhelds, and validate logo padding in a ZPL software previewer.",
      },
      {
        id: "c",
        label:
          "Spend all 6 hours perfecting the cosmetic logo layout and defer recovery/GS1 checks until after go-live.",
      },
    ],
    feedback: {
      recommended:
        "Choose option b. Serial-number integrity during fault recovery and scannable GS1-128 compliance require physical hardware validation, while cosmetic padding is safely verified off-rig.",
      good: "Prioritizing scarce physical lab hardware for fault recovery and barcode scannability maximizes risk reduction per hour while offloading visual tweaks to fast emulators.",
      bad: "Equal splits or cosmetic-first testing waste scarce printer-rig hours on low-severity layout pixels while leaving duplicate serials and unreadable shipping labels untested.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Split the 6 hours evenly—2 hours each—so every ticket gets equal hardware lab time.",
          good: "Ensures every backlog item receives some hardware touch time.",
          bad: "Under-tests complex printer-pause/resume state recovery and wastes 2 precious rig hours on trivial logo padding.",
        },
        {
          optionId: "b",
          label:
            "Spend 3 hours on ribbon-out/head-open serial recovery, 2.5 hours on GS1-128 check digits and Unicode diacritics scanned by real handhelds, and validate logo padding in a ZPL software previewer.",
          good: "Focuses physical hardware on compliance-critical barcode encoding and irreversible serial-sequence recovery bugs.",
          bad: "Leaves a small chance of minor thermal bleed around the logo that must be spotted during first-article print inspection.",
        },
        {
          optionId: "c",
          label:
            "Spend all 6 hours perfecting the cosmetic logo layout and defer recovery/GS1 checks until after go-live.",
          good: "Guarantees brand-approved visual placard aesthetics.",
          bad: "Risks retailer chargebacks from unscannable GS1-128 barcodes and duplicated lot serials after a routine ribbon swap.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-08",
    role: "tester_engineer",
    theme: "prioritization",
    format: "short_text",
    context:
      "Forty-eight hours before peak seasonal production begins, QA discovers four open defects in the release candidate: (1) DC torque-gun controller interlock fails to block line advance after a missed fastener, (2) multi-shift timestamp rollover drops 1 minute of OEE data at 00:00, (3) pallet-wrap counter resets to zero on manual reprint instead of preserving total wraps, and (4) plant-manager dashboard pie chart clips long line names on 1280px laptops.",
    prompt:
      "Rank these four defects from highest to lowest priority and justify the top blocker in one or two sentences.",
    feedback: {
      recommended:
        "Priority order: (1) Torque-gun interlock failure (safety/escape critical defect blocker), (2) Multi-shift 00:00 timestamp rollover (corrupts production/traceability metrics daily), (3) Pallet-wrap counter reset on reprint (operational rework/reporting nuisance), (4) Dashboard pie-chart label clipping (cosmetic UI).",
      good: "Putting product safety and line-interlock enforcement first, followed by daily data integrity, operational workarounds, and cosmetic polish reflects manufacturing risk accurately.",
      bad: "Ranking visual dashboard issues or convenience counters ahead of a disabled torque-gun interlock creates direct recall and customer-safety exposure.",
    },
  },
  {
    id: "qa-mfg-09",
    role: "tester_engineer",
    theme: "trade_off",
    format: "long_text",
    context:
      "Your plant schedules a single 2-hour maintenance window this Sunday to deploy an MES-to-PLC gateway upgrade. Running the full end-to-end automated plus manual regression suite takes 7 hours. Business leadership refuses to extend the window because Monday's aerospace order carries late-delivery penalties.",
    prompt:
      "Design a defensible regression-scoping plan that fits inside the 2-hour window, explicitly documenting what you run, what you defer, what compensating controls protect the plant, and the go/no-go rollback criteria.",
    feedback: {
      recommended:
        "Execute pre-window staging validation on digital twins/PLC simulators first, reserve the 2-hour window for high-risk live smoke checks (gateway handshake, interlock signals, recipe download, scrap/good-count sync, alarm propagation, rollback dry-run), defer low-risk reporting UI tests to Monday monitoring, and establish hard rollback triggers at T+90 minutes.",
      good: "A strong trade-off separates pre-window rehearsal from live cutover verification, protects safety and data-capture invariants, names explicit residual risks, and locks a timed rollback gate so Monday production is never left stranded.",
      bad: "Simply chopping the last 5 hours of the test sheet alphabetically—or promising zero risk without stating deferred scope and rollback triggers—leaves critical gateway paths blind.",
    },
  },
  {
    id: "qa-mfg-10",
    role: "tester_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "A vendor delivers a PLC-to-MES edge-collector negative test suite for your packaging line. Reviewing the test code, you notice every 'signal loss' test cleanly closes the TCP socket via `FIN` and verifies reconnection after 5 seconds. None of the tests simulate power brownouts, half-open dropped cables, stuck/frozen tag values, or corrupted CRC frames.",
    prompt:
      "Should you accept this vendor test suite as sufficient coverage for PLC signal-loss failure modes?",
    feedback: {
      recommended:
        "No. Real industrial network faults frequently present as silent freezes, half-open sockets, intermittent packet loss, or stale PLC timestamps—not graceful TCP FIN disconnects.",
      good: "Evaluating the realism of negative tests catches dangerous blind spots where an edge collector appears healthy while quietly dropping reject counts or repeating stale sensor values.",
      bad: "Accepting graceful-disconnect-only tests creates false confidence and leaves operators unaware when line telemetry stalls during real electrical or switch faults.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Allows you to sign off on the vendor deliverable quickly without requesting additional test-rig engineering.",
          bad: "Leaves the line vulnerable to silent stale-data incidents and hung reconnect loops during actual cable pulls or brownouts.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Requires realistic fault injection (blackhole drops, stale heartbeat detection, corrupted frames, bounded retry backoff) before sign-off.",
          bad: "Extends acceptance testing slightly to configure a network-impairment proxy or managed switch port drop.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-11",
    role: "tester_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "During hardware-in-the-loop (HIL) validation of a chemical batching station, you place a certified 50.00 kg calibration weight on the floor scale simulator and trigger a tare-and-dispense cycle. Over 20 consecutive cycles, the MES records weights drifting from 50.00 kg to 49.42 kg, while the local PLC indicator still displays 50.00 kg consistently.",
    prompt:
      "What are your immediate containment, diagnostic, and reporting steps before the batching release proceeds?",
    feedback: {
      recommended:
        "Block the release immediately, capture raw PLC register values vs. MES ingested payloads (checking unit scaling, floating-point accumulation, stale tare offsets, or polling race conditions), preserve reproduction logs and cycle timestamps, and escalate a defect with exact drift slope and certified-weight evidence.",
      good: "Blocking deployment while isolating the discrepancy between the local PLC display and MES ingestion prevents costly out-of-spec chemical batches and speeds up root-cause debugging.",
      bad: "Assuming the certified weight or scale hardware is faulty without comparing raw PLC tags to MES math lets a systemic tare/scaling bug slip into production.",
    },
  },
  {
    id: "qa-mfg-12",
    role: "tester_engineer",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Following a spring daylight-saving-time (DST) transition, three plants operating across two time zones report intermittent duplicate serial numbers in the global MES archive. All duplicates cluster around shift-change hours between 00:00 and 03:00 local time. Each plant's local line server generates sequence numbers using `YYYYMMDD-HH-SEQ` before syncing to the central database.",
    prompt:
      "How do you investigate the root cause, build a deterministic automated regression test, and recommend a durable fix?",
    feedback: {
      recommended:
        "Check local-vs-UTC serialization, DST fallback/forward hour handling, NTP clock skew between line servers, and sequence-table reset logic; build an automated time-injected test replaying both DST transitions and midnight rollovers across multiple plant time zones; and recommend UTC ISO-8601 timestamps paired with plant-scoped unique constraints and monotonic sequence generators.",
      good: "Combining time-zone reproduction tests with monotonic/UTC identity invariants prevents both DST-hour collisions and cross-plant serial duplicates permanently.",
      bad: "Only testing current wall-clock time in a single timezone or increasing random retries hides a deterministic schema defect that will recur every spring and fall.",
    },
  },
  {
    id: "qa-mfg-13",
    role: "tester_engineer",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Automated recall-drill tests in staging currently depend on quarterly snapshots restored from production databases. Each restore takes 3 days, introduces customer-sensitive metadata into lower environments, and breaks whenever schema migrations land mid-quarter.",
    prompt:
      "Which long-term test-data strategy should you champion?",
    options: [
      {
        id: "a",
        label:
          "Automate a nightly unmasked copy of production into staging so QA always has fresh lot genealogy.",
      },
      {
        id: "b",
        label:
          "Build a version-controlled synthetic lot-genealogy generator that deterministically creates realistic parent/child splits, rework loops, scrap, and shipments on demand.",
      },
      {
        id: "c",
        label:
          "Freeze staging on one static 2023 database dump and stop updating test records so existing scripts stay stable.",
      },
    ],
    feedback: {
      recommended:
        "Choose option b. A deterministic synthetic generator eliminates sensitive data exposure, runs in seconds per CI build, stays aligned with schema migrations, and explicitly exercises rare recall topologies.",
      good: "Versioned synthetic genealogy data lets teams reliably test complex multi-tier recalls without violating data privacy or waiting days for brittle production restores.",
      bad: "Nightly unmasked copies create serious security/compliance exposure, while frozen dumps slowly drift away from real schema and product configurations.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Automate a nightly unmasked copy of production into staging so QA always has fresh lot genealogy.",
          good: "Mirrors current production volume and newly launched SKUs automatically.",
          bad: "Violates data-minimization and customer-confidentiality controls by spreading unmasked production records into lower environments.",
        },
        {
          optionId: "b",
          label:
            "Build a version-controlled synthetic lot-genealogy generator that deterministically creates realistic parent/child splits, rework loops, scrap, and shipments on demand.",
          good: "Fast, repeatable, privacy-safe, and capable of seeding rare edge cases (co-mingled rework, partial supplier holds) on every CI run.",
          bad: "Requires upfront domain modeling with manufacturing engineers to keep edge-case distributions realistic as new processes are added.",
        },
        {
          optionId: "c",
          label:
            "Freeze staging on one static 2023 database dump and stop updating test records so existing scripts stay stable.",
          good: "Zero short-term maintenance effort for legacy test assertions.",
          bad: "Quickly becomes obsolete against new schema migrations, product families, and regulatory fields.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-14",
    role: "tester_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "During a late-night push to clear a rework WIP bottleneck, operations requests an emergency MES configuration flag that temporarily bypasses the mandatory dual electronic signature (operator + quality inspector) on scrapped-and-reworked aerospace fasteners. They promise to re-enable it Monday morning.",
    prompt:
      "Should QA approve bypassing dual electronic-signature verification as a temporary production workaround?",
    feedback: {
      recommended:
        "No. Bypassing regulated dual electronic signatures invalidates compliance controls, creates un-auditable lot releases, and routinely turns 'temporary' workarounds into major audit non-conformances.",
      good: "Refusing to bypass a safety/compliance gate—while offering compliant alternatives such as a mobile inspector tablet or dedicated rework approval queue—keeps both quality integrity and WIP flow moving.",
      bad: "Approving an unverified compliance bypass compromises product airworthiness traceability and removes non-repudiation evidence for every unit processed during the window.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Clears the immediate WIP backlog quickly without calling in additional approvers.",
          bad: "Directly violates controlled rework authorization, risks escaping uninspected fasteners, and triggers severe audit findings.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Protects regulatory compliance, customer safety, and audit integrity; pushes the team toward a safe operational fix (e.g., on-call QE sign-off lane).",
          bad: "Requires short-term escalation to Quality Management to staff rework approvals until the bottleneck clears.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-15",
    role: "tester_engineer",
    theme: "decision_making",
    format: "short_text",
    context:
      "A machine-vision camera vendor provides an updated defect-detection model for an electronics PCB solder-joint line. On your 5,000-board golden validation set, false rejects drop by 35% (saving hours of manual re-inspection), but false accepts (escaped defective solder joints) rise from 0.02% to 0.14%.",
    prompt:
      "What pass/fail decision criteria should govern this update, and what is your recommendation?",
    feedback: {
      recommended:
        "Reject the update as configured because escaped defects increased 7× (0.02% to 0.14%), exceeding typical automotive/electronics PPM budgets. Recommend evaluating a tighter confidence threshold, retraining on the missed defect classes, or routing borderline boards to an automated secondary review lane rather than accepting higher escapes.",
      good: "Separating false-reject efficiency gains from the asymmetric cost of customer-escaping defects demonstrates disciplined quality engineering and gives the team a concrete threshold-tuning path.",
      bad: "Approving a model purely because manual rework drops ignores downstream warranty, field-failure, and recall costs caused by a 7× spike in missed defects.",
    },
  },
  {
    id: "qa-mfg-16",
    role: "tester_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "Plant Engineering wants to deploy a minor PLC ladder-logic timing tweak to speed up a bottling conveyor by 8% with no re-testing of safety light-curtain interlocks, arguing 'the interlock rung wasn't edited.' Quality Compliance insists on a full multi-day IQ/OQ/PQ re-validation cycle. The debate has stalled the weekly launch meeting.",
    prompt:
      "How do you mediate this deadlock as the QA lead and turn it into an evidence-based validation plan both sides can endorse?",
    feedback: {
      recommended:
        "Anchor both teams on an objective PLC diff and risk assessment: prove which rungs, timers, and I/O tags changed; confirm whether faster conveyor speed affects stopping distance relative to the light-curtain response time; execute targeted regression of affected safety interlocks and cycle-time timing checks; and record formal signed rationale for any unimpacted PQ sections left untouched.",
      good: "Replacing emotional opinions with an impact-scoped PLC diff and physics-based safety check (stopping distance vs. speed) satisfies Compliance rigor while avoiding unnecessary multi-day downtime.",
      bad: "Siding blindly with Engineering risks an unverified safety hazard at higher conveyor speed; siding blindly with full re-validation erodes trust and encourages future shadow changes.",
    },
  },
  {
    id: "qa-mfg-17",
    role: "tester_engineer",
    theme: "resource_allocation",
    format: "yes_no",
    context:
      "An ISO 9001 surveillance audit begins next Tuesday, and your quality manager discovered that automated test evidence for the gauge-calibration lockout feature (preventing expired torque wrenches from logging passes) is missing for the past 90 days. Two QA engineers are currently building a roadmap Industry 4.0 telemetry automation framework due next month.",
    prompt:
      "Should you reassign those two QA engineers off the telemetry framework this week to verify and document the calibration-lockout controls before the audit?",
    feedback: {
      recommended:
        "Yes. A failing ISO 9001 surveillance finding on unverified calibration controls threatens customer certification and shipments immediately, whereas a one-week slide on internal telemetry automation is recoverable.",
      good: "Protecting active certification by focusing QA capacity on an acute compliance evidence gap—while adding a regression test so the gap cannot recur—uses resources proportionally.",
      bad: "Continuing new automation work while knowingly entering an audit with missing calibration-lockout proof risks major non-conformances, corrective-action overhead, and customer holds.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Closes an acute certification risk on time and gives the team a chance to automate the missing lockout check immediately afterward.",
          bad: "Delays the Industry 4.0 telemetry automation milestone by roughly one week.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Keeps long-term automation engineering momentum uninterrupted this sprint.",
          bad: "Exposes the plant to a predictable ISO 9001 major non-conformance and unplanned post-audit remediation work.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-18",
    role: "tester_engineer",
    theme: "prioritization",
    format: "single_choice",
    context:
      "Peak-season build volume starts Monday morning. A mandatory WMS-to-MES inventory sync patch fixes a deadlock on high-volume SKU allocations. You have time for only one deep test block before code freeze.",
    prompt:
      "Which test block should run first before approving the sync patch for peak volume?",
    options: [
      {
        id: "a",
        label:
          "Load-and-concurrency stress testing of simultaneous lot allocations, partial picks, and rollback on deadlock timeout across top 20 high-velocity SKUs.",
      },
      {
        id: "b",
        label:
          "Exploratory UI testing of warehouse admin preference screens and color-contrast polish on inventory export reports.",
      },
      {
        id: "c",
        label:
          "Single-user happy-path smoke test consuming 1 unit of a slow-moving spare-part SKU.",
      },
    ],
    feedback: {
      recommended:
        "Choose option a. The patch specifically modifies high-volume allocation locking, so multi-threaded concurrency and rollback behavior under realistic peak load is the decisive risk.",
      good: "Matching the test block directly to the patch's failure mode (contention and deadlock recovery on hot SKUs) gives the highest defect-detection value before peak build.",
      bad: "Running single-user happy paths or admin UI checks leaves the exact concurrency race condition untested until Monday morning's peak surge hits production.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Load-and-concurrency stress testing of simultaneous lot allocations, partial picks, and rollback on deadlock timeout across top 20 high-velocity SKUs.",
          good: "Directly verifies thread safety, data conservation, and recovery speed under peak contention.",
          bad: "Requires synthetic multi-SKU seed data and parallel worker scripts to execute cleanly.",
        },
        {
          optionId: "b",
          label:
            "Exploratory UI testing of warehouse admin preference screens and color-contrast polish on inventory export reports.",
          good: "Catches minor usability rough edges in back-office screens.",
          bad: "Offers zero signal about whether the WMS-to-MES sync patch deadlocks or corrupts stock counts under peak load.",
        },
        {
          optionId: "c",
          label:
            "Single-user happy-path smoke test consuming 1 unit of a slow-moving spare-part SKU.",
          good: "Confirms basic service availability and database connectivity.",
          bad: "Cannot reproduce lock contention, partial-pick edge cases, or timeout rollbacks.",
        },
      ],
    },
  },
  {
    id: "qa-mfg-19",
    role: "tester_engineer",
    theme: "trade_off",
    format: "short_text",
    context:
      "You are standardizing automated label verification for a 12-plant rollout using industrial Zebra printers. Maintaining a farm of 12 physical printers across firmware versions in the QA lab costs $18k plus floor space and consumables; a software ZPL raster emulator costs almost nothing and runs in parallel inside CI.",
    prompt:
      "How would you split test coverage between the ZPL software emulator and physical printers to balance cost, speed, and defect detection?",
    feedback: {
      recommended:
        "Run 100% of dynamic data, layout, localization, and GS1-128 syntax/barcode-content assertions against the ZPL emulator in every CI pull request, and keep a small representative lab matrix (2–3 physical printers spanning major DPI/firmware families) for nightly/release hardware checks covering cutter timing, media-out recovery, ribbon darkness, and handheld optical scannability.",
      good: "A hybrid pyramid keeps CI fast and inexpensive while reserving real hardware for physical failure modes—DPI scaling, darkness bleed, jams, and optical decode rates—that emulators cannot observe.",
      bad: "Relying exclusively on emulators misses physical print/scan defects; keeping one physical printer per plant duplicates maintenance overhead without proportionate coverage gain.",
    },
  },
  {
    id: "qa-mfg-20",
    role: "tester_engineer",
    theme: "evaluation",
    format: "long_text",
    context:
      "Your factory is automating OPC-UA recipe downloads directly from MES to high-speed food-packaging machines, replacing manual operator keypad entry. The current QA exit criteria require only: (1) 100% unit tests passing, (2) schema validation of JSON recipe payloads, and (3) one successful happy-path download on an offline test PLC.",
    prompt:
      "Evaluate whether those exit criteria are adequate for automated OPC-UA recipe downloads, identify the missing verification dimensions, and propose concrete acceptance gates before go-live.",
    feedback: {
      recommended:
        "No—the current criteria are inadequate for cyber-physical recipe actuation. Add gates for: (a) read-back verification (confirming every PLC parameter equals the MES recipe before line start), (b) unit/bounds safety clamps (temperature, seal pressure, allergen line-clearance locks), (c) partial-write/network-drop atomicity and rollback, (d) unauthorized-change/role-based OPC-UA security checks, (e) dry-run shadow comparison against manual entries across product families, and (f) signed audit trail of who triggered which recipe version.",
      good: "Evaluating exit criteria against the blast radius of bad packaging parameters (food safety, allergen cross-contact, spoiled runs, machine damage) turns a superficial API checklist into an industrial-grade release gate.",
      bad: "Approving live OPC-UA recipe actuation on JSON schema checks and one happy-path download overlooks silent partial writes, unit mismatches (°C vs °F), and missing read-back verification.",
    },
  },
];
