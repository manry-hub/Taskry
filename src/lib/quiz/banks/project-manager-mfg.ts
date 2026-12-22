import type { QuizQuestion } from "@/types/quiz";

export const PROJECT_MANAGER_MFG: QuizQuestion[] = [
  {
    id: "projm-mfg-01",
    role: "project_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "You are 36 hours into a 72-hour annual plant shutdown for an ERP/MES cutover. During WIP inventory migration, reconciliation flags a 4% quantity and lot-number mismatch on serialized subassemblies feeding Final Assembly Line 1. Restarting the line with inaccurate lot genealogy violates customer traceability requirements, while full manual recounting on the floor takes 10 hours.",
    prompt: "What is your immediate course of action?",
    options: [
      {
        id: "a",
        label:
          "Force-load the legacy balances to keep the shutdown window intact and instruct planners to adjust variances during Week 1 production.",
      },
      {
        id: "b",
        label:
          "Invoke the cutover triage checkpoint: isolate the affected lot ranges, deploy a targeted floor recount and reconciliation team in parallel with non-impacted migration steps, and hold the go/no-go gate until mismatch hits zero or approved variance tolerances.",
      },
      {
        id: "c",
        label:
          "Immediately trigger full rollback to the legacy system so the plant can guarantee a Monday morning restart without investigating the root cause.",
      },
    ],
    feedback: {
      recommended:
        "Option B: contain the mismatch to the affected lot ranges, run a targeted physical recount alongside unaffected cutover tracks, and keep the go/no-go gate tied to verified traceability before restarting Line 1.",
      good:
        "Protecting serialized lot genealogy while preserving parallel progress on healthy workstreams gives leadership accurate options at the scheduled checkpoint without rushing bad data into production.",
      bad:
        "Force-loading corrupt WIP creates downstream recalls and scrap holds; calling an immediate full rollback before sizing a 10-hour recount wastes 36 hours of cutover work unnecessarily.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Force-load balances and fix during Week 1",
          good: "Preserves the paper timeline inside the 72-hour shutdown window.",
          bad: "Poisons lot genealogy, risks regulatory or customer audit failures, and turns a 10-hour recount into weeks of manual ERP/MES unwinding.",
        },
        {
          optionId: "b",
          label: "Isolate affected lots and run targeted recount in parallel",
          good: "Limits blast radius, keeps other migration tracks moving, and bases the go/no-go call on verified physical counts.",
          bad: "Requires rapid overtime mobilization of warehouse leads and a clear checkpoint deadline if recount findings uncover deeper script defects.",
        },
        {
          optionId: "c",
          label: "Trigger immediate full rollback",
          good: "Guarantees a familiar system on Monday morning with zero traceability risk from the new platform.",
          bad: "Abandons a salvageable cutover before assessing whether the 4% mismatch is an isolated mapping issue fixable inside the remaining 36 hours.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-02",
    role: "project_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Ten days before Site Acceptance Testing (SAT) for a new automated palletizer, the OEM vendor notifies you that a proprietary safety PLC module is delayed three weeks due to a supplier shortage. The vendor suggests jumping the light-curtain safety interlocks temporarily so mechanical engineers can complete dry-run throughput testing on schedule.",
    prompt:
      "Do you approve bypassing the light-curtain interlocks to keep mechanical dry-run testing on schedule?",
    feedback: {
      recommended:
        "No. Bypassing machine-guarding interlocks during commissioning introduces an unacceptable crush/entrapment hazard and violates OSHA/ISO 13849 safety gate rules. Re-sequence the test plan to run safe static checks or install a certified temporary guarding control approved by EHS.",
      good:
        "Holding a hard line on safety interlocks protects personnel and keeps commissioning legally compliant while pushing the vendor to deliver an engineered workaround or expedited spare.",
      bad:
        "Accepting an informal safety bypass normalizes unsafe shortcuts under schedule pressure and exposes both the project team and plant leadership to severe injury and shutdown liability.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — bypass interlocks to finish dry-run testing on time",
          good: "Allows immediate visibility into mechanical conveyor alignment before the PLC arrives.",
          bad: "Creates a severe safety hazard, fails EHS sign-off, and sets a dangerous precedent that schedule trumps machine guarding.",
        },
        {
          optionId: "no",
          label: "No — refuse the bypass and re-sequence SAT tasks",
          good: "Upholds EHS compliance, shifts non-energized checks and software simulation forward, and forces vendor accountability for the delayed module.",
          bad: "Likely pushes formal high-speed SAT completion out by two to three weeks unless a certified loaner module is sourced.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-03",
    role: "project_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "You are leading a cross-site MES standardization rollout across four legacy plants: two discrete automotive stamping sites, one aerospace machining facility, and one batch chemical plant. Each site director claims their local work-order routing, scrap codes, and traveler templates are unique and refuses to adopt the corporate template unchanged.",
    prompt:
      "In 2–4 sentences, how would you structure the standardization governance so you achieve meaningful global comparability without forcing unworkable processes onto specialized plants?",
    feedback: {
      recommended:
        "Define a strict global core (common master-data taxonomy, KPI formulas, top-level downtime/scrap categories, and security/audit controls) representing roughly 80% of the template, while allowing governed local extensions only where documented regulatory or physical process differences (e.g., batch vs. discrete, AS9100 traceability) justify them. Require a cross-site design authority and plant sponsor sign-off for any exception so custom deviations are visible, justified, and periodically reviewed.",
      good:
        "Separates non-negotiable data/reporting standards from legitimate manufacturing-mode differences and uses clear exception governance instead of informal negotiation.",
      bad:
        "Either mandates a rigid one-size-fits-all template that breaks specialized operations or lets every plant fork the system until corporate reporting becomes impossible.",
    },
  },
  {
    id: "projm-mfg-04",
    role: "project_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A precision CNC machining cell is moving from paper job travelers and end-of-shift spreadsheet logs to real-time MES barcode scanning. Leadership wants a two-week parallel run where operators maintain both paper and digital records so the plant has a fallback if MES misbehaves. Floor supervisors warn that double-entry will slow cycle times, trigger operator fatigue, and create conflicting counts between the paper binder and MES.",
    prompt:
      "Design the parallel-run plan: specify (1) how you prevent dual-entry drift and operator overload, (2) concrete daily reconciliation metrics and tolerance thresholds, and (3) explicit exit criteria to retire paper travelers safely.",
    feedback: {
      recommended:
        "Keep the parallel run strictly time-boxed (e.g., 5–10 consecutive shifts per cell) and declare one temporary system of record per step (paper for official lot sign-off only during week 1, or digital primary with paper exception log only) rather than full blind duplication. Measure daily reconciliation between physical piece counts, MES transactions, scrap/rework tags, and ERP inventory postings (targeting >99.5% quantity match, 100% lot/serial accuracy, zero unlogged downtime >15 min, and scan-completion compliance >98%). Pair each shift with a roving super-user to log friction and reconcile discrepancies at shift handover—not operators working overtime. Exit criteria require 3–5 consecutive clean shifts meeting all thresholds with zero Sev-1/Sev-2 defects, signed off jointly by Production, Quality, Finance, and IT.",
      good:
        "Defines bounded scope, assigns reconciliation ownership away from already-busy machinists, sets measurable exit gates, and prevents 'permanent parallel run' drift.",
      bad:
        "Treats parallel run as an open-ended safety blanket with no system-of-record rule, vague 'feels ready' exit language, and unmeasured double-entry burden that erodes trust in MES.",
    },
  },
  {
    id: "projm-mfg-05",
    role: "project_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Five days before a scheduled weekend MES cutover for Packaging Lines 1–4, a senior shift supervisor asks to add 14 custom downtime reason codes and a new shift-handover summary dashboard. The supervisor argues the current dashboard doesn't match the whiteboard they use today. Development estimates 3 days of build and testing, which collides directly with cutover dress rehearsal and operator freeze.",
    prompt: "How do you decide and communicate the outcome?",
    options: [
      {
        id: "a",
        label:
          "Approve the custom dashboard immediately so the shift supervisor becomes a vocal champion on go-live day.",
      },
      {
        id: "b",
        label:
          "Freeze go-live scope: verify whether any of the 14 codes are legally or contractually mandatory, log the remainder and dashboard as a prioritized Wave 2 enhancement (targeted 2–3 weeks post-hypercare), and offer a temporary mapped cheat-sheet linking whiteboard terms to standard MES codes for Day 1.",
      },
      {
        id: "c",
        label:
          "Reject the request without review and remind supervisors that requirements closed three months ago.",
      },
    ],
    feedback: {
      recommended:
        "Option B: distinguish true compliance/safety gaps from convenience preferences, protect the cutover freeze, bridge the transition with a simple mapping sheet, and commit the dashboard to a dated post-go-live backlog.",
      good:
        "Respects the floor supervisor's operational reality while defending regression stability and keeping the cutover dress rehearsal intact.",
      bad:
        "Injecting untested UI and master-data changes five days before cutover threatens stability; dismissing the supervisor outright drives resistance and shadow spreadsheets on Day 1.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Approve changes five days pre-cutover",
          good: "Buys short-term goodwill from an influential shift supervisor.",
          bad: "Breaks the testing freeze, pulls developers off cutover prep, and invites copycat last-minute demands from other shifts.",
        },
        {
          optionId: "b",
          label: "Check compliance need, defer to Wave 2, provide mapping sheet",
          good: "Safeguards the cutover baseline while giving operators a practical Day 1 bridge and a transparent post-launch delivery path.",
          bad: "Requires a firm, empathetic conversation to address the supervisor's disappointment with waiting until post-hypercare.",
        },
        {
          optionId: "c",
          label: "Flatly reject citing closed requirements",
          good: "Enforces strict baseline discipline with minimal meeting overhead.",
          bad: "Risks missing a genuine operational gap and alienates the exact floor leaders needed to drive MES adoption.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-06",
    role: "project_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "During the final two weeks before ERP/MES floor rollout, attendance logs show that 3rd-shift press operators have skipped 60% of their scheduled hands-on tablet training sessions. The 3rd-shift superintendent tells you, 'They're veteran operators—they'll pick it up during production, and I don't want to pull them off presses just to click around a sandbox.'",
    prompt:
      "Should you escalate and enforce mandatory 3rd-shift hands-on training completion before granting go-live clearance?",
    feedback: {
      recommended:
        "Yes. Skipping hands-on training for an entire shift guarantees Day 1 bottlenecks, scrap-reporting errors, and frantic radio calls when no day-shift experts are on site. Escalate to the plant manager to authorize staggered line relief or brief overtime coverage so every 3rd-shift operator completes core transactions before cutover.",
      good:
        "Protecting operator readiness on the least-supported shift prevents predictable night-shift stoppages and removes the unfair burden of learning live under production pressure.",
      bad:
        "Deferring to 'they'll figure it out live' confuses years of mechanical press skill with familiarity in a new digital workflow and shifts avoidable disruption into hypercare.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — enforce mandatory training completion before go-live",
          good: "Ensures consistent competence across all three shifts and exposes workflow usability bugs before live production begins.",
          bad: "Creates short-term scheduling friction with the 3rd-shift superintendent and may require minor overtime or relief-operator expense.",
        },
        {
          optionId: "no",
          label: "No — let 3rd shift learn on the job after go-live",
          good: "Avoids short-term friction and keeps 3rd-shift press uptime untouched before launch.",
          bad: "Almost certainly produces high error rates, unlogged downtime, frustrated operators, and night-shift escalations during hypercare.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-07",
    role: "project_manager",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "A 24/7 stamping plant is entering Week 1 of post-go-live hypercare for an ERP/WMS integration. Your entire support pool consists of 3 trained floor super-users, 2 external functional consultants, and 1 plant IT specialist. Production runs three 8-hour shifts (Days, Swings, Nights), and the busiest shipping/receiving dock activity happens between 06:00 and 18:00.",
    prompt:
      "In 2–4 sentences, how would you allocate this team across the three shifts and set up escalation paths so coverage is sustainable and critical dock/line issues never wait until morning?",
    feedback: {
      recommended:
        "Place 2 super-users, both functional consultants, and the plant IT specialist primarily across peak dock/daylight hours (06:00–18:00) with staggered overlap at shift changes (05:30–06:30 and 14:00–15:00), and assign 1 rotating super-user on-floor for the night shift backed by a clear on-call rotation for the plant IT specialist and consultants for Sev-1 line-stop or shipping blockers. Enforce mandatory rest caps (no back-to-back double shifts), use a single war-room triage channel for ticket handoffs, and review incident counts daily at 07:00 to rebalance hours by Week 2.",
      good:
        "Matches staffing density to peak operational risk, protects shift handovers where errors spike, and prevents hypercare burnout through on-call guardrails.",
      bad:
        "Spreading everyone thin 24/7 or leaving nights completely uncovered with no escalation SLA causes either exhaustion or stalled overnight shipments.",
    },
  },
  {
    id: "projm-mfg-08",
    role: "project_manager",
    theme: "prioritization",
    format: "long_text",
    context:
      "An overhead bridge-crane installation slips 9 days, compressing the final commissioning window before Start of Production (SOP) down to just 10 working days. Four downstream workstreams are now competing for the same floor footprint and engineering leads: (1) high-voltage electrical tie-in and LOTO verification, (2) dry-cycle FAT/SAT conveyor speed tests, (3) operator ergonomics walk-through, and (4) Quality Gauge R&R calibration.",
    prompt:
      "Lay out your re-sequenced 10-day critical-path plan. State which workstreams are non-negotiable gates before SOP, which can run in parallel or off-line, what risks remain if you hold the SOP date, and when you would recommend pushing SOP instead.",
    feedback: {
      recommended:
        "Sequence safety and legal prerequisites first: (1) electrical tie-in, insulation testing, and LOTO verification are absolute hard gates before any energized movement (Days 1–3). As zones clear, run (2) dry-cycle SAT in parallel with staged (4) Quality Gauge R&R on non-interfering stations/fixtures (Days 4–7), keeping area barricades strict so quality engineers aren't working inside live test envelopes. Condense (3) operator ergonomics walk-throughs into targeted 2-hour station huddles during safe lock-out breaks (Days 6–8), reserving Days 9–10 for punch-list closure and final EHS/Quality sign-off. Flag explicitly that compressed scheduling leaves zero buffer for an actuator/sensor defect or failed Gauge R&R; recommend slipping SOP rather than launching if LOTO verification fails, critical safety guarding is incomplete, or Gauge R&R falls outside customer tolerance.",
      good:
        "Respects physical/safety dependencies, overlaps independent tasks safely, distinguishes compressible review steps from hard compliance gates, and pre-defines the SOP slip trigger.",
      bad:
        "Tries to run energized SAT and unguarded ergonomics checks simultaneously, treats Gauge R&R as optional post-SOP work, or ignores the zero-buffer risk on the revised timeline.",
    },
  },
  {
    id: "projm-mfg-09",
    role: "project_manager",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Midway through a conveyor mezzanine expansion, structural steel fabrication and rigging bids come in 14% over your approved CapEx baseline ($420k variance on a $3M project). The capital steering committee confirms the ceiling is strictly fixed with zero contingency top-up available.",
    prompt: "Which trade-off approach do you present to the steering committee?",
    options: [
      {
        id: "a",
        label:
          "Cut the project's EHS lighting, fall-protection rail upgrades, and operator inspection platforms to close the $420k gap immediately.",
      },
      {
        id: "b",
        label:
          "Present a structured value-engineering options matrix: Option 1 defers non-critical Phase 2 spur conveyors to next fiscal year's CapEx; Option 2 shifts certain rigging work to planned weekend windows to cut overtime premiums; Option 3 evaluates certified alternative steel suppliers—showing exact schedule, throughput, and maintenance trade-offs for each.",
      },
      {
        id: "c",
        label:
          "Proceed with the full $3.42M scope without escalation and absorb the overage silently using the plant's annual MRO maintenance budget.",
      },
    ],
    feedback: {
      recommended:
        "Option B: bring quantified value-engineering and phasing options that protect safety, core throughput, and financial governance while giving the steering committee a transparent decision.",
      good:
        "Maintains CapEx integrity and safety standards while translating budget pressure into concrete scope, phasing, and procurement choices.",
      bad:
        "Cutting safety infrastructure is unacceptable; misclassifying CapEx overages into OpEx/MRO budgets violates financial controls and invites audit failure.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Cut lighting, fall protection, and inspection platforms",
          good: "Closes the $420k variance rapidly without delaying core conveyor delivery.",
          bad: "Creates serious EHS hazards, impairs safe maintenance access, and likely fails internal safety review before startup.",
        },
        {
          optionId: "b",
          label: "Present phased scope and value-engineering options matrix",
          good: "Preserves safety and financial compliance, highlights real throughput vs. schedule impacts, and keeps authority with the CapEx committee.",
          bad: "Requires rapid re-quoting with vendors and engineering to verify the savings numbers are realistic.",
        },
        {
          optionId: "c",
          label: "Hide the $420k overrun inside the MRO OpEx budget",
          good: "Avoids a hard conversation with the steering committee.",
          bad: "Violates accounting capitalization rules, starves routine plant maintenance, and risks serious compliance consequences.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-10",
    role: "project_manager",
    theme: "evaluation",
    format: "yes_no",
    context:
      "During the final EHS/safety gate review for a new automated wash-line startup, Production leadership pressures you to sign off on Phase 1 go-live using a 'conditional open punch-list.' All primary electrical guards pass, but one item remains open: a secondary pneumatic air-purge valve lacks verified lockout/tagout (LOTO) energy-isolation labeling and a physical bleed-down check.",
    prompt:
      "Should you approve Phase 1 production startup with that LOTO item left open on the post-launch punch-list?",
    feedback: {
      recommended:
        "No. Any unverified energy-isolation (LOTO) point is a stop-work safety gate, not a cosmetic punch-list item. Keep the gate closed until Maintenance and EHS verify zero-energy isolation, apply permanent LOTO placards, and sign off—typically a quick fix that avoids catastrophic startup risk.",
      good:
        "Evaluating punch-list items by hazard severity rather than total item count keeps safety gates credible and ensures nobody maintains pressurized equipment without verified isolation.",
      bad:
        "Bundling unresolved LOTO gaps into a 'conditional' startup approval teaches the organization that safety sign-offs are negotiable whenever shipping targets loom.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — allow conditional startup and close LOTO post-launch",
          good: "Avoids delaying initial ramp-up production by a shift or two.",
          bad: "Leaves maintenance technicians exposed to unexpected pneumatic release during jams or changeovers and breaches EHS governance.",
        },
        {
          optionId: "no",
          label: "No — hold the EHS gate until LOTO verification is complete",
          good: "Protects worker safety, upholds legal and internal compliance, and focuses the team on closing a single high-priority fix rapidly.",
          bad: "Temporarily holds back Phase 1 line release until Maintenance and EHS complete the isolation test and labeling.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-11",
    role: "project_manager",
    theme: "situational",
    format: "yes_no",
    context:
      "A critical automated vision-inspection camera for a medical-device packaging line arrives on-site with cracked optics from freight damage. The OEM can ship a refurbished, factory-reconditioned loaner in 48 hours so SAT and operator training stay on track, but a brand-new serialized unit takes 4 weeks—which would push past your customer PPAP submission date.",
    prompt:
      "Would you accept the refurbished loaner temporarily to keep SAT and training moving while the new unit is built?",
    feedback: {
      recommended:
        "Yes—provided Quality and Engineering confirm in writing that the loaner matches exact optical/resolution specs, carries current calibration certificates, and that formal customer PPAP or IQ/OQ/PQ validation is re-verified with a documented swap-out protocol once the new unit arrives.",
      good:
        "Separates learning/commissioning continuity from final regulated validation, preventing a 4-week dead stop while honoring quality and traceability controls.",
      bad:
        "Refusing the loaner blindly wastes 4 weeks of floor readiness; accepting it silently without calibration docs or a PPAP swap-out plan compromises regulatory compliance.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — use calibrated loaner for SAT/training with formal swap-out plan",
          good: "Protects the commissioning schedule, enables operator training and recipe tuning now, and keeps the final PPAP package compliant when the new unit is verified.",
          bad: "Adds a modest second calibration/re-verification effort and brief downtime window when swapping in the new camera.",
        },
        {
          optionId: "no",
          label: "No — wait four weeks for the brand-new camera before starting SAT",
          good: "Avoids swapping hardware later and keeps commissioning strictly on final production-intent equipment.",
          bad: "Burns four idle weeks, compresses downstream testing unnecessarily, and virtually guarantees missing the customer PPAP deadline.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-12",
    role: "project_manager",
    theme: "problem_solving",
    format: "short_text",
    context:
      "Two weeks before mock cutover #2 for a plant ERP replacement, automated data-cleansing scripts extract bills of materials (BOMs) and routings from the legacy AS/400 system. Results show 18% orphaned scrap factors, duplicate raw-material SKUs, and inactive work centers still referenced by active customer orders.",
    prompt:
      "In 2–4 sentences, how would you organize the remediation sprint to clean this master data in time for mock cutover #2 without stalling the technical migration team?",
    feedback: {
      recommended:
        "Triage the dirty records strictly by active production impact (focus first on active open orders, top 80% Pareto SKUs, and near-term MPS runs rather than dead 5-year-old items). Stand up a daily data-war-room pairing Manufacturing Engineering (BOM/routings), Materials/Purchasing (duplicate SKUs), and Finance (costing/scrap) with named single-threaded owners and SLA targets per exception bucket. Simultaneously have the migration team continue testing load scripts with a frozen delta extract and enforce an immediate master-data freeze in the legacy AS/400 so new dirty records stop entering.",
      good:
        "Applies Pareto triage, stops new data decay with a freeze, assigns cross-functional domain owners instead of dumping cleanup on IT, and keeps migration testing unblocked.",
      bad:
        "Asking IT to guess valid scrap factors or delaying all migration tests until 100% of historical SKUs are spotless guarantees missed cutover dates and inaccurate costing.",
    },
  },
  {
    id: "projm-mfg-13",
    role: "project_manager",
    theme: "strategic_thinking",
    format: "long_text",
    context:
      "Executive leadership wants to execute three major modernization initiatives across two sister plants over the next 18 months: (1) an ERP version upgrade with chart-of-accounts harmonization, (2) autonomous guided vehicle (AGV) warehouse material flow deployment, and (3) real-time SPC quality analytics integration. Both plants share a small central IT/OT team and peak production runs heavily in Q4.",
    prompt:
      "Propose a sequenced 18-month rollout roadmap. Explain (1) the order of initiatives and technical dependencies, (2) how you stagger Plant A vs. Plant B to avoid simultaneous downtime or shared-resource burnout, and (3) where you place Q4 freezes and stabilization buffers.",
    feedback: {
      recommended:
        "Anchor the sequence on data foundations before automation: first complete the ERP upgrade and master-data harmonization (Months 1–6 at Pilot Plant A, then stabilized rollout to Plant B in Months 7–10) because both AGVs and SPC rely on clean item, location, and order IDs. Deploy SPC analytics in parallel-light or right after ERP stabilizes (Months 8–13) since it is read-heavy and carries low physical downtime risk. Schedule physical AGV warehouse deployment separately by plant (Plant A Months 10–14, Plant B Months 14–18) once ERP/WMS bin accuracy is proven above 99%. Respect a strict Q4 change freeze for high-risk cutovers (allowing only prep, training, and dry-runs in Q4) and build a 4-week hypercare/stabilization buffer after each major plant go-live so the shared IT/OT team resets before moving to the next wave.",
      good:
        "Aligns technical dependencies (clean ERP data before physical AGVs), uses a pilot-plant template approach, protects peak Q4 revenue, and paces scarce IT/OT specialists.",
      bad:
        "Launches all three initiatives concurrently across both plants during Q4, causing conflicting bin-location definitions, double-booked engineers, and severe customer shipping disruption.",
    },
  },
  {
    id: "projm-mfg-14",
    role: "project_manager",
    theme: "risk_assessment",
    format: "single_choice",
    context:
      "At the final Go/No-Go readiness review 48 hours before a weekend ERP/MES cutover, two red flags surface: (1) mock cutover #2 ran 2 hours longer than the approved weekend maintenance window, and (2) the rollback procedure for serialized customer shipping labels was never rehearsed end-to-end.",
    prompt: "What recommendation do you give the executive steering committee?",
    options: [
      {
        id: "a",
        label:
          "Recommend 'Go'—assume the migration team will naturally run 2 hours faster in production now that they have done it twice, and write up label rollback notes during the weekend.",
      },
      {
        id: "b",
        label:
          "Recommend 'No-Go / Hold' with a concrete recovery plan: postpone cutover to the next scheduled weekend window, optimize the slow migration job with a timed rehearsal to prove at least 20% buffer inside the window, and execute an end-to-end label rollback test before returning to the Go/No-Go gate.",
      },
      {
        id: "c",
        label:
          "Recommend a 'Partial Go'—cut over ERP financial ledgers over the weekend while keeping shipping labels and MES on the legacy system with manual spreadsheets bridging them indefinitely.",
      },
    ],
    feedback: {
      recommended:
        "Option B: hold the cutover gate until both the runtime buffer and the untested serialized-label rollback are proven in rehearsal. A controlled two-week delay costs far less than missing Monday shipments without a working fallback.",
      good:
        "Uses evidence-based Go/No-Go criteria and delivers an actionable remediation timeline rather than relying on hope or risky split-brain workarounds.",
      bad:
        "Hoping production runs faster than rehearsal ignores real data surprises, and leaving shipping labels on indefinite spreadsheets introduces severe billing and traceability errors.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Go anyway and assume faster execution",
          good: "Maintains the originally announced cutover date on paper.",
          bad: "Enters the weekend already over budget on time and blind on how to recover serialized shipping labels if cutover fails.",
        },
        {
          optionId: "b",
          label: "No-Go until window buffer and rollback are rehearsed",
          good: "Protects customer shipments, eliminates blind recovery risk, and gives executives a clear, time-boxed path to a confident Go.",
          bad: "Incurs short-term schedule slip, vendor extension fees, and stakeholder disappointment at the 48-hour mark.",
        },
        {
          optionId: "c",
          label: "Cut over ERP finance only and bridge shipping via spreadsheets",
          good: "Shows partial visible progress on the original weekend.",
          bad: "Creates dangerous inventory/shipment desynchronization and manual reconciliation debt across the dock and finance.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-15",
    role: "project_manager",
    theme: "decision_making",
    format: "short_text",
    context:
      "During equipment build for a new packaging line, a controls engineer submits a $65,000 purchase order change to upgrade the conveyor servo drives, citing 'smoother acceleration and better cycle time.' The baseline engineering spec already meets target takt time, and the request arrives with no updated ROI sheet or vendor lead-time confirmation.",
    prompt:
      "In 2–4 sentences, what decision and governance steps do you apply before approving or rejecting this change order?",
    feedback: {
      recommended:
        "Place the change order on hold pending a formal Change Request package containing: (1) quantified takt-time or OEE gain beyond the baseline spec with calculated ROI/payback, (2) exact delivery lead-time impact on the critical path, (3) compatibility/spares/maintenance impact (e.g., whether it introduces a non-standard drive family), and (4) funding source verification against contingency or separate CapEx. Only escalate for sponsor approval if it delivers measurable business value without jeopardizing commissioning; otherwise keep the baseline drives and log the upgrade for future continuous improvement.",
      good:
        "Applies disciplined gold-plating control—separating 'nice-to-have engineering elegance' from baseline requirements—and forces evidence-based cost, lead-time, and spares analysis.",
      bad:
        "Rubber-stamping unbudgeted spec upgrades erodes CapEx contingency and introduces spare-parts bloat, while arbitrarily rejecting without checking cycle-time bottlenecks misses genuine ROI.",
    },
  },
  {
    id: "projm-mfg-16",
    role: "project_manager",
    theme: "leadership",
    format: "long_text",
    context:
      "Two days before planned go-live on a regulated medical/automotive subassembly line, a tense deadlock erupts in the steering call: Quality Assurance refuses to sign off because electronic batch-record audit trails in MES show minor timestamp formatting mismatches during rework loops. Plant Operations argues the backlog is 3 weeks deep and insists the line must cut over Monday or miss major OEM penalties.",
    prompt:
      "How do you mediate this conflict and guide the team to a defensible decision? Cover (1) how you frame the facts objectively without taking sides, (2) what technical/procedural verification you run immediately, and (3) how you structure the final recommendation and escalation.",
    feedback: {
      recommended:
        "First reset the meeting around shared objective facts rather than personalities: pull actual sample audit-trail outputs from the rework loop and have QA, IT, and Regulatory specify whether the timestamp mismatch breaks legal/customer compliance (e.g., 21 CFR Part 11 / IATF 16949 chronology or non-repudiation) or is purely a display formatting quirk. Run a rapid 4-hour verification session testing two options: (a) whether IT can apply and regression-test a targeted config patch before Monday, or (b) whether a documented, QA-approved temporary compensating control (e.g., signed timestamped rework traveler attached to the lot) satisfies compliance while the patch ships in Week 1. Present both the compliance exposure and the OEM penalty cost side-by-side to the plant director/executive sponsor so neither QA nor Operations feels steamrolled, and record the final decision and residual risk formally in the project decision log.",
      good:
        "Lowers emotional heat through fact-based triage, separates regulatory compliance from cosmetic issues, explores compensating controls, and puts final risk ownership cleanly with the executive sponsor.",
      bad:
        "Pressuring QA to drop a legitimate audit-trail concern compromises certifications; blindly siding with QA without checking if a patch or compensating control exists forfeits avoidable OEM penalties.",
    },
  },
  {
    id: "projm-mfg-17",
    role: "project_manager",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Your plant has only two senior PLC/controls engineers supporting both current commissioning and new-line expansion. Line 2 (already ramping up) suffers a lingering intermittent sensor-timing defect causing 3 micro-stops per shift. Meanwhile, Line 4's OEM Factory Acceptance Test (FAT) is scheduled at the vendor facility next week and requires controls sign-off before shipment.",
    prompt: "How do you allocate the two controls engineers next week?",
    options: [
      {
        id: "a",
        label:
          "Send both engineers to the Line 4 FAT next week so the vendor shipment stays on schedule, and ask maintenance mechanics on Line 2 to watch the micro-stops.",
      },
      {
        id: "b",
        label:
          "Split coverage intentionally: keep one senior engineer on-site focused on resolving Line 2's micro-stops (protecting live OEE and capturing PLC trace logs), while sending the second engineer to lead Line 4's critical controls FAT checklist backed by remote peer review from the on-site engineer at end-of-day.",
      },
      {
        id: "c",
        label:
          "Cancel Line 4's in-person FAT entirely and let the OEM ship the line untested while both engineers stay on Line 2.",
      },
    ],
    feedback: {
      recommended:
        "Option B: split the pair intentionally so live Line 2 stabilization continues while Line 4's FAT receives qualified controls inspection with remote backup on high-risk logic reviews.",
      good:
        "Avoids accepting expensive unverified defects at the vendor dock while maintaining skilled ownership of active production losses.",
      bad:
        "Leaving live micro-stops completely unowned bleeds OEE; shipping an unverified automated line from the OEM transfers cheap factory fixes into expensive on-site downtime.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Send both to Line 4 FAT",
          good: "Ensures thorough, fast controls inspection at the OEM facility.",
          bad: "Leaves a live ramping line without controls diagnostics for a week, risking escalation of micro-stops into a hard stoppage.",
        },
        {
          optionId: "b",
          label: "Split one on-site (Line 2) and one at FAT (Line 4) with remote review",
          good: "Protects both live throughput and incoming equipment quality while using remote collaboration to cover blind spots.",
          bad: "Requires clear task prioritization and slightly tighter daily coordination so neither engineer gets pulled into constant context-switching.",
        },
        {
          optionId: "c",
          label: "Cancel FAT and ship untested",
          good: "Puts maximum firepower on fixing Line 2 immediately.",
          bad: "Usually creates weeks of costly on-site rework during Line 4 commissioning when vendor engineers are no longer side-by-side with the build.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-18",
    role: "project_manager",
    theme: "prioritization",
    format: "yes_no",
    context:
      "It is Day 4 of post-go-live hypercare. Receiving dock operators report intermittent 8-second barcode scan timeouts that slow truck unloading and back up pallets at the door. Simultaneously, a regional operations director asks your developer to prioritize fixing a minor cosmetic lag where a supervisor KPI summary chart updates every 30 minutes instead of every 5 minutes.",
    prompt:
      "Should you hold the hypercare engineering team strictly on fixing the 8-second scan timeouts before touching the KPI refresh chart?",
    feedback: {
      recommended:
        "Yes. Hypercare triage must rank floor throughput, shipping/receiving flow, and safety/quality blockers ahead of reporting cosmetics. Communicate a clear ETA to the regional director explaining that the KPI chart is logged as Priority 3 and will enter the queue immediately after scan latency is resolved.",
      good:
        "Maintains disciplined severity-based triage so engineers aren't distracted from real dock bottlenecks by executive visibility requests.",
      bad:
        "Chasing a cosmetic dashboard refresh while trucks queue at the dock undermines floor morale, inflates carrier detention fees, and erodes credibility in hypercare governance.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — prioritize dock scan timeouts first and defer KPI refresh",
          good: "Restores physical receiving throughput quickly and stops pallet staging congestion.",
          bad: "Requires managing expectations with a senior director who wants faster chart refreshes right away.",
        },
        {
          optionId: "no",
          label: "No — pull engineers onto the KPI chart refresh first",
          good: "Satisfies an executive stakeholder's visible request quickly.",
          bad: "Prolongs physical dock delays, raises demurrage/detention costs, and frustrates operators relying on the system to move freight.",
        },
      ],
    },
  },
  {
    id: "projm-mfg-19",
    role: "project_manager",
    theme: "trade_off",
    format: "short_text",
    context:
      "Ahead of an MES deployment, pulling assembly operators off a live line for 6 hours of hands-on sandbox training will reduce this week's plant OEE by roughly 2.5%. The operations manager proposes replacing classroom sessions with 45-minute self-paced e-learning videos watched during breaks so live line output stays untouched.",
    prompt:
      "In 2–4 sentences, how would you propose balancing short-term OEE protection against real operator readiness?",
    feedback: {
      recommended:
        "Use a blended cohort model rather than all-or-nothing: assign short 20-minute e-learning videos only for basic navigation/concepts, then pair them with focused 2-hour hands-on sandbox labs covering critical floor transactions (scrap, downtime codes, rework, shift handover) run in staggered pods using float/relief operators or planned changeover windows. This protects the bulk of line OEE while verifying every operator can actually complete real MES tasks accurately before Day 1—preventing a much larger post-go-live OEE dip.",
      good:
        "Respects the plant's weekly output pressure while refusing to pretend passive videos replace muscle memory for exception handling on a shop floor.",
      bad:
        "Relying solely on break-room videos saves 2.5% OEE this week only to lose far more in scrap, stalled lines, and operator frustration after go-live.",
    },
  },
  {
    id: "projm-mfg-20",
    role: "project_manager",
    theme: "evaluation",
    format: "long_text",
    context:
      "Thirty days after a plant-wide ERP/MES go-live, the project steering committee wants to close the hypercare war room, release external consultants, and hand operations over to steady-state BAU support. Some departments feel ready, while Warehouse and Finance still report occasional reconciliation mismatches at month-end close.",
    prompt:
      "Define your hypercare exit-criteria framework. Specify (1) quantitative operational, data, and support metrics required for exit, (2) how you handle the open Warehouse/Finance month-end mismatches (full exit, conditional/phased exit, or extend), and (3) what formal handover artifacts BAU teams must accept before consultants roll off.",
    feedback: {
      recommended:
        "Evaluate exit strictly against objective gates across four pillars: (1) System Stability & Support—zero open Sev-1/Sev-2 defects, ticket backlog stable/trending down, SLA attainment >95% for 2 consecutive weeks, and <10% repeat 'how-to' tickets; (2) Production & Quality—OEE and cycle times recovered to baseline/target thresholds with 100% lot traceability; (3) Data & Financial Integrity—inventory accuracy >99% and clean reconciliation across ERP/MES/WMS through at least one full month-end close; (4) People Readiness—internal L1/L2 support staff resolving >85% of incidents independently without consultant intervention. Given the open Warehouse/Finance mismatches, recommend a targeted conditional exit: stand down general floor war-room staffing and roll off non-finance consultants, while keeping a narrow hypercare tail (1 functional finance/WMS specialist + named internal owners) through one clean verified month-end cycle. Before full closure, BAU teams must formally sign off on updated SOPs, runbooks, escalation matrices, known-error logs, system architecture/integration maps, access-control lists, and a 30/60/90-day continuous-improvement backlog.",
      good:
        "Prevents premature consultant roll-off that dumps unresolved month-end pain on Finance, while avoiding expensive indefinite hypercare across areas that are already stable.",
      bad:
        "Closing hypercare strictly by calendar date ('Day 30 is here') leaves financial reconciliation broken and traps plant teams without documentation or trained internal ownership.",
    },
  },
];
