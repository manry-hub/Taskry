import type { QuizQuestion } from "@/types/quiz";

export const IT_PRODUCT_MANAGER_MFG: QuizQuestion[] = [
  {
    id: "pm-mfg-01",
    role: "it_product_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "During a Tuesday gemba walk on Packaging Line 4, you discover operators have stopped using the new MES tablet rework screen and are instead jotting defect codes onto laminated cards tied to the conveyor guardrail. The plant manager wants you to push a mandatory screen-lock update next Monday so operators cannot advance a pallet without completing the digital rework form.",
    prompt: "How do you respond as the internal MES Product Manager?",
    options: [
      {
        id: "a",
        label:
          "Shadow two full shifts on Line 4 first to observe why operators reverted to laminated cards, then ship targeted workflow fixes before enforcing any hard digital gate.",
      },
      {
        id: "b",
        label:
          "Approve the mandatory screen-lock update for Monday to force compliance and restore complete defect-code capture in the MES database immediately.",
      },
      {
        id: "c",
        label:
          "Remove the digital rework screen from Line 4 indefinitely and let shift leads transcribe the laminated cards into Excel at end of shift.",
      },
    ],
    feedback: {
      recommended:
        "Option A: shadow operators across shifts to diagnose the friction driving the workaround, fix the UX or takt-time mismatch, and introduce hard gates only once the digital flow matches line reality.",
      good:
        "Direct shop-floor discovery surfaces hidden constraints—thick gloves, glare, 28-second cycle times, or missing defect codes—that forcing compliance would only convert into inaccurate click-through data or line slowdowns.",
      bad:
        "Hard-locking a broken workflow drives phantom defect selections and resentment, while retreating to end-of-shift Excel permanently degrades real-time scrap visibility and plant trust in the MES.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Shadow shifts first, fix friction, then gate",
          good:
            "Uncovers true root causes on the line and builds operator buy-in so digital defect data is both fast and accurate.",
          bad:
            "Takes several days of observation and delays clean MES defect capture for the current week.",
        },
        {
          optionId: "b",
          label: "Force the mandatory screen-lock on Monday",
          good:
            "Guarantees a non-null defect code in the database starting immediately.",
          bad:
            "Triggers line-stop pressure, encourages operators to tap the first dropdown option just to clear the gate, and corrupts Pareto scrap analytics.",
        },
        {
          optionId: "c",
          label: "Drop the screen and revert to Excel transcription",
          good:
            "Removes immediate friction for packaging operators during a busy production week.",
          bad:
            "Introduces delayed, error-prone manual entry and teaches plants that ignoring MES releases gets them rolled back.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-02",
    role: "it_product_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Three months after launching a standardized WMS dock-to-stock barcode workflow across your four plants, receiving dock cycle time improved by 22% at Plants A and B, stayed flat at Plant C, and worsened by 18% at Plant D. The operations VP asks you to add an expedited 'single-tap bulk receive' override button to the shared handheld app for Plant D.",
    prompt:
      "Should you ship the bulk-receive override button into the shared WMS app before diagnosing Plant D's receiving bottleneck?",
    feedback: {
      recommended:
        "No. Investigate why Plant D diverges—label quality, mixed-SKU supplier pallets, Wi-Fi dead zones on dock doors 7–10, or staging layout—before weakening lot-level traceability with a bulk override.",
      good:
        "When the same software improves two plants by 22% and regresses a fourth, variance almost always points to local physical process, hardware, or supplier-data differences rather than a missing bypass control.",
      bad:
        "Adding a bulk-receive shortcut masks the real root cause, leaks across other plants once discovered, and breaks upstream lot traceability required for recalls and FIFO enforcement.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — add the bulk-receive override button now",
          good:
            "Temporarily clears dock congestion pressure at Plant D if operators are drowning in incoming trucks.",
          bad:
            "Creates an unverified inventory gap, encourages bypassed scans across all four plants, and fails to fix whatever is physically slowing Plant D.",
        },
        {
          optionId: "no",
          label: "No — diagnose Plant D's local root cause first",
          good:
            "Preserves receiving accuracy and lot genealogy while isolating whether the issue is RF coverage, damaged vendor barcodes, or dock staffing.",
          bad:
            "Requires spending a few intense days auditing dock logs and shadowing receivers at Plant D while the VP waits for relief.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-03",
    role: "it_product_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Leadership wants your multi-plant IT product roadmap to move all six factories onto a single unified MES/QMS/WMS core over 18 months. However, Plant 2 (your highest-margin automotive stamping site) insists on keeping its heavily customized legacy scheduling screen because its die-changeover sequencing logic was tailored over 9 years.",
    prompt:
      "State the one strategic principle and governance rule you would use to decide which legacy plant features become core product capabilities versus plant-specific extensions or retirements.",
    feedback: {
      recommended:
        "Standardize core workflows and data models across all plants by default; allow a custom capability into the core only when it demonstrates measurable multi-plant OEE, quality, or compliance lift, and fund any truly unique single-plant exception as an isolated, time-boxed extension with local ownership.",
      good:
        "Strong answers combine a clear value threshold (measurable operational impact, multi-plant reusability) with architectural separation (config/extension over core forks) and an executive tie-breaker.",
      bad:
        "Weak answers either say 'build whatever the highest-margin plant asks for' (which guarantees permanent code forks) or 'force everyone onto identical screens with zero exceptions' (which stalls adoption and misses real stamping constraints).",
    },
  },
  {
    id: "pm-mfg-04",
    role: "it_product_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "You are planning to retire paper job travelers across your CNC machining cell (42 machines, 3 shifts) in favor of RFID-tagged tote carriers linked to the MES. A single lost traveler history breaks aerospace lot traceability and triggers an automatic customer audit hold. Your engineering team wants a big-bang Friday cutover to eliminate double data entry immediately.",
    prompt:
      "Design your risk assessment and phased paper-traveler retirement plan. Identify the top operational and compliance risks, define your parallel-run exit criteria, and describe the fallback procedure if RFID reads fail mid-shift.",
    feedback: {
      recommended:
        "Map the highest-severity risks—metallic RF interference near CNC fixtures, torn/detached tags, operator missed scan-outs, and network drops—then run a bounded pilot cell in parallel mode until hitting explicit exit criteria (e.g., 99.5% read accuracy, zero unrecoverable genealogy gaps, full shift-end reconciliation across 4 consecutive weeks) before cutting over remaining machines. Keep pre-numbered paper contingency travelers and offline local buffering ready for mid-shift failures.",
      good:
        "An effective answer addresses physical shop-floor realities (coolant, metal shielding, shift handovers), defines quantifiable audit-ready exit gates, avoids indefinite dual entry, and ensures every contingency pallet retains unbroken serial/lot lineage.",
      bad:
        "A weak answer endorses a big-bang Friday switch, focuses solely on software uptime instead of physical RFID read reliability, or omits how paper fallback records are reconciled back into MES once service resumes.",
    },
  },
  {
    id: "pm-mfg-05",
    role: "it_product_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "With one quarter of engineering capacity available, two VP sponsors are deadlocked. The Quality Director demands a QMS automated non-conformance (NCR) workflow with electronic signatures ahead of an ISO 9001 surveillance audit in 10 weeks. The Maintenance Manager demands a CMMS preventive-maintenance mobile checklist because unplanned press downtime cost $420K last quarter.",
    prompt: "Which prioritization decision should you propose to the executive steering committee?",
    options: [
      {
        id: "a",
        label:
          "Split the squad 50/50 across both modules so each VP sees visible UI progress before the end of the quarter.",
      },
      {
        id: "b",
        label:
          "Deliver the minimal audit-critical QMS NCR workflow first (hard ISO deadline with customer-loss risk) while running a lean discovery spike for CMMS PM checklists and scheduling its build immediately after audit freeze, explicitly showing the downtime risk accepted in the interim.",
      },
      {
        id: "c",
        label:
          "Commit 100% of the quarter to the CMMS mobile checklist because $420K in downtime exceeds the direct cost of a paper-based audit response.",
      },
    ],
    feedback: {
      recommended:
        "Option B: time-box the minimum viable ISO-compliant NCR slice to protect certification and revenue, avoid half-built work across both teams, and queue CMMS discovery right behind it with leadership explicitly signing off on the interim downtime exposure.",
      good:
        "Separating hard external compliance deadlines from high-ROI operational improvements—while scoping the first release strictly to audit-essential features—preserves delivery focus and prevents context-switching waste.",
      bad:
        "Splitting a small manufacturing IT team 50/50 usually causes both the ISO NCR workflow and the CMMS mobile tool to miss their usable milestones, while blindly choosing downtime without proving an interim paper audit passes ISO risks halting shipments.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Split capacity 50/50 between QMS and CMMS",
          good:
            "Temporarily lowers political friction because both sponsors see active sprint work.",
          bad:
            "Doubles context switching, delays both releases, and creates high risk of failing the 10-week ISO deadline with two incomplete modules.",
        },
        {
          optionId: "b",
          label: "Minimal QMS audit slice first, CMMS discovery queued next",
          good:
            "Protects the immovable external audit date while trimming gold-plating so CMMS can start sooner with validated operator requirements.",
          bad:
            "Leaves the presses without digital PM checklists for one more quarter, requiring interim manual PM tracking.",
        },
        {
          optionId: "c",
          label: "Commit 100% to CMMS and rely on paper for ISO",
          good:
            "Directly attacks a verified $420K/quarter unplanned downtime driver.",
          bad:
            "Gambles customer qualification and ISO certification unless quality formally proves the existing manual NCR process can pass the surveillance audit.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-06",
    role: "it_product_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "During a quarterly roadmap review, a senior controls engineer openly challenges your proposed MES dashboard redesign in front of three plant managers, arguing that your first-pass-yield (FPY) widget counts automated test retries differently than the PLC counters the operators trust.",
    prompt:
      "Should you pause the dashboard sign-off and co-define a single reconciled FPY calculation with the controls engineer and plant leads before resuming rollout?",
    feedback: {
      recommended:
        "Yes. In manufacturing, two conflicting FPY numbers destroy credibility instantly; aligning the exact numerator, denominator, and retry-handling rule with controls engineering and operations protects adoption and turns a vocal skeptic into a champion.",
      good:
        "Addressing metric discrepancies transparently—right at the boundary between PLC/SCADA signals and MES event aggregation—ensures executives and shift supervisors act on the same truth.",
      bad:
        "Pushing past a known PLC-to-MES discrepancy guarantees operators will ignore the dashboard during morning tier meetings and keep pulling spreadsheets directly from the line controller.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — pause sign-off and reconcile FPY definition",
          good:
            "Fixes metric integrity before launch, respects domain expertise on the floor, and prevents conflicting KPIs during plant tier meetings.",
          bad:
            "Adds a brief delay to the dashboard release while PLC tag mapping and retry rules are documented and validated.",
        },
        {
          optionId: "no",
          label: "No — proceed with sign-off and explain differences later",
          good:
            "Hits the scheduled demo milestone date on paper.",
          bad:
            "Guarantees distrust across all three plants once supervisors spot discrepancies between the overhead screen and their machine PLC totals.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-07",
    role: "it_product_manager",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "Your internal manufacturing product team has 6 engineers, 1 UX designer, and 1 QA engineer supporting MES, QMS, and WMS across 3 plants. Every Monday, 40–60% of sprint capacity gets consumed by ad-hoc SQL report pulls, barcode printer label tweaks, and custom ERP sync hotfixes requested directly by plant leads.",
    prompt:
      "How would you restructure capacity allocation and intake triage so your team stops operating as a plant ticket queue and reliably ships roadmap outcomes?",
    feedback: {
      recommended:
        "Ring-fence a fixed operational/support buffer (for example, 20–25% of capacity handled by a rotating duty engineer) plus self-service reporting templates for routine pulls; funnel all non-outage plant requests through a single intake board scored on multi-plant impact before entering sprint planning.",
      good:
        "Strong answers explicitly separate unplanned floor incidents from planned product work, name a concrete allocation split (e.g., 70% roadmap / 20% KTLO & floor fixes / 10% tech debt or self-service), and shift recurring report requests to self-service.",
      bad:
        "Weak answers rely on telling engineers to 'work faster' or 'say no to plant managers' without giving plants a transparent intake SLA or self-service path for legitimate daily questions.",
    },
  },
  {
    id: "pm-mfg-08",
    role: "it_product_manager",
    theme: "prioritization",
    format: "long_text",
    context:
      "You inherit a bloated MES/QMS/WMS backlog containing 48 unranked requests from three plants. Top vocal items include: (1) automated scrap reason Pareto alerts on Line 1, (2) dark-mode UI for warehouse tablets, (3) real-time ERP inventory sync fixing 4% phantom stockouts in WMS, (4) custom PDF certificate-of-analysis layout for one regional customer, and (5) tablet-based calibration-due lockout preventing expired torque wrenches from logging assembly checks.",
    prompt:
      "Explain the prioritization framework you would apply to rank these five items, give your recommended order (1 to 5), and justify the operational, compliance, and adoption trade-offs behind each placement.",
    feedback: {
      recommended:
        "Score items using explicit manufacturing impact dimensions: compliance/safety exposure, working-capital or downtime value, multi-plant reach, and implementation effort. A strong order typically places (5) calibration-due lockout and (3) real-time ERP/WMS inventory sync at the top (hard quality escape risk + systemic stockout pain), followed by (1) automated scrap Pareto alerts (repeatable yield lift), (4) single-customer PDF CoA (narrow scope, handle via template/workaround), and (2) tablet dark-mode UI last (unless glare tests prove eye strain impairs scan accuracy).",
      good:
        "Great answers tie priority to hard manufacturing metrics—cost of poor quality, customer escapes, inventory accuracy, OEE, and audit exposure—while validating whether seemingly cosmetic items mask real physical usability issues.",
      bad:
        "Weak answers rank by stakeholder loudness, oldest ticket date, or shortest engineering effort without weighing defect-escape severity or multi-plant leverage.",
    },
  },
  {
    id: "pm-mfg-09",
    role: "it_product_manager",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Your RFID pallet-tracking pilot in the finished-goods warehouse is 90% ready. Hardware tests show passive UHF portals hit 98.4% read accuracy on dry cardboard cases, but drop to 86% on foil-lined insulated cartons. Upgrading to dual-polarized readers plus active tags adds $140K to the rollout budget and pushes deployment back 10 weeks.",
    prompt: "Which product trade-off should you recommend for the rollout?",
    options: [
      {
        id: "a",
        label:
          "Launch passive UHF portals for dry cardboard lines now while retaining barcode handheld scans as the explicit exception workflow for foil-lined SKUs, and re-evaluate tag/antenna placement only after measuring exception volume over 60 days.",
      },
      {
        id: "b",
        label:
          "Hold the entire warehouse rollout for 10 weeks and absorb the $140K active-tag upgrade so every SKU family launches with uniform RFID automation on Day 1.",
      },
      {
        id: "c",
        label:
          "Deploy passive UHF portals on all SKUs including foil-lined cartons and let warehouse clerks reconcile missing pallets during the quarterly physical inventory count.",
      },
    ],
    feedback: {
      recommended:
        "Option A: capture immediate productivity gains on the 98.4%-accurate standard SKUs while routing the foil-lined exception family through a clean barcode scan gate, measuring real exception cost before authorizing $140K of extra hardware.",
      good:
        "Hybrid exception handling honors physical RF limitations without sacrificing shipment accuracy or stalling ROI across the majority of warehouse volume.",
      bad:
        "Spending $140K upfront before proving whether foil-lined SKU volume justifies it wastes capital, while silently accepting 86% read rates creates chronic shipping errors and phantom inventory.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Roll out passive UHF + barcode exception for foil SKUs",
          good:
            "Delivers fast value on reliable lines, maintains 100% shipment scan integrity, and bases any future hardware spend on real throughput data.",
          bad:
            "Requires clear visual labeling and short operator training so clerks know which cartons still need a handheld scan.",
        },
        {
          optionId: "b",
          label: "Delay rollout 10 weeks and spend $140K upfront",
          good:
            "Avoids running two scanning workflows concurrently if foil-lined SKUs make up the majority of volume.",
          bad:
            "Delays measurable savings across dry cardboard lines and locks in high recurring active-tag costs before validating cheaper antenna tuning options.",
        },
        {
          optionId: "c",
          label: "Accept 86% reads and reconcile quarterly",
          good:
            "Fastest path to turning on all portals with zero extra hardware cost.",
          bad:
            "Missing 14% of foil-lined pallets breaks customer ASNs, invoice accuracy, and lot recall readiness for months.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-10",
    role: "it_product_manager",
    theme: "evaluation",
    format: "yes_no",
    context:
      "Your internal MES team celebrates hitting 96% daily active login adoption among production supervisors three months after launching a new OEE & scrap dashboard. However, plant scrap rate has not moved from 4.8%, and average unplanned downtime remains unchanged at 11.2%.",
    prompt:
      "Should you declare the OEE & scrap dashboard launch a product success based on the 96% login adoption metric?",
    feedback: {
      recommended:
        "No. Daily logins are only an activity indicator; evaluate manufacturing product success on whether supervisors use the data to trigger corrective actions that move leading indicators (top-loss closure rate, changeover duration) and lagging outcomes (OEE, scrap %, first-pass yield).",
      good:
        "Distinguishing vanity usage metrics (logins, page views) from operational impact metrics reveals whether the dashboard is actually driving floor behavior or just opened passively on a tier-meeting TV.",
      bad:
        "Declaring victory on login volume while scrap stays stuck at 4.8% misleads executives, misallocates future roadmap budget, and hides missing workflows like escalation routing or root-cause ownership.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — 96% supervisor login proves launch success",
          good:
            "Confirms the dashboard is accessible, reliable, and visible during daily routines.",
          bad:
            "Confuses screen exposure with operational improvement; ignores why scrap and downtime have not improved at all.",
        },
        {
          optionId: "no",
          label: "No — logins alone do not prove operational value",
          good:
            "Forces a useful follow-up audit into whether reason codes are actionable, thresholds are trusted, and tier meetings actually assign owners to top losses.",
          bad:
            "Requires having a harder conversation with leadership about why high software usage has not yet yielded measurable plant savings.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-11",
    role: "it_product_manager",
    theme: "situational",
    format: "short_text",
    context:
      "Five minutes before the monthly plant steering call, the Plant Manager of Site C emails you asking to pull a scheduled barcode kitting pilot because night-shift assemblers complained in a morning huddle that handheld scanners 'slow down their build rate by 15 seconds per subassembly.'",
    prompt:
      "What immediate evidence check and decision posture should you bring into the steering call in five minutes?",
    feedback: {
      recommended:
        "Acknowledge the cycle-time concern without cancelling the pilot blindly; ask to verify the exact 15-second step against live timestamp logs and shadow one night-shift run while quantifying the defect/wrong-part rework cost the barcode check prevents, then agree on a concrete 7-day go/no-go threshold.",
      good:
        "Strong answers combine empathy for assembler takt time, skepticism toward unmeasured anecdotes, quick comparison against actual wrong-kit scrap costs, and a time-boxed test rather than immediate cancellation.",
      bad:
        "Weak answers either dismiss night-shift feedback as 'resistance to change' or cancel the pilot outright before verifying whether a mount, holster, or auto-advance scan setting eliminates the 15-second delay.",
    },
  },
  {
    id: "pm-mfg-12",
    role: "it_product_manager",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Across two electronics assembly plants, first-pass yield (FPY) reported in the QMS dropped from 94.2% to 88.7% immediately after a software update that added mandatory barcode scans on sub-board transfers. Quality engineering believes solder defects spiked; production believes the new MES scan logic is double-counting reworked boards as fresh failures.",
    prompt:
      "Lay out your step-by-step product investigation plan to isolate whether the 5.5-point FPY drop is a real manufacturing defect spike, a data/instrumentation bug, or an operator workflow error. Specify what evidence you inspect, whom you involve, and how you communicate findings to leadership.",
    feedback: {
      recommended:
        "First freeze sweeping operational conclusions and pull the exact pre- and post-update event cohort: compare raw AOI/ICT test-station pass counts and physical scrap-bin counts against QMS FPY totals to separate real defects from calculation bugs. Trace 20 failed serial numbers end-to-end across barcode scan timestamps, rework loops, and PLC/test logs with Quality and Controls engineers. Shadow operators on the transfer step to check for double scans or wrong-mode selections. Publish a concise status note separating confirmed facts, root cause (whether logic bug or defect trend), hotfix or containment plan, and corrected historical baseline if reporting was skewed.",
      good:
        "A strong answer validates physical reality (scrap bin and automated test counts) against software telemetry, isolates serial-level lineage, avoids blaming operators prematurely, and addresses how historical FPY reporting will be transparently restated if the formula erred.",
      bad:
        "A weak answer blindly rolls back the update without tracing serials, assumes operators are scanning wrong without observing the floor, or lets quality halt production lines before confirming actual physical defect volume increased.",
    },
  },
  {
    id: "pm-mfg-13",
    role: "it_product_manager",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your company is acquiring a mid-sized plastics molding plant that runs an aging local ERP, paper work orders, and Excel quality logs. Leadership asks for your 12-month digital integration roadmap before the deal closes.",
    prompt: "Which integration sequencing strategy delivers the safest, highest-value path?",
    options: [
      {
        id: "a",
        label:
          "Phase 1: stabilize OT network, master data (SKUs, BOMs, defect codes), and read-only production/scrap visibility; Phase 2: roll out standardized WMS barcode receiving and QMS hold workflows; Phase 3: retire paper travelers with full MES execution once data discipline matures.",
      },
      {
        id: "b",
        label:
          "Cut over ERP, MES, QMS, and WMS simultaneously on Day 90 post-close so corporate IT only supports one technology stack from the start.",
      },
      {
        id: "c",
        label:
          "Leave the acquired plant completely isolated on Excel and paper for two years while corporate builds custom connectors into its legacy ERP.",
      },
    ],
    feedback: {
      recommended:
        "Option A: anchor master data and baseline visibility first, solve high-leverage inventory/quality risks in Phase 2, and introduce full MES paperless execution only after floor processes and infrastructure can sustain it.",
      good:
        "Sequencing data hygiene and visibility ahead of tight real-time shop-floor enforcement dramatically lowers disruption risk while giving leadership trustworthy KPIs early.",
      bad:
        "A Day-90 big-bang cutover during post-merger integration invites severe shipping and billing outages, while spending two years building custom legacy ERP connectors locks in throwaway debt.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Phased: master data & visibility -> WMS/QMS -> MES",
          good:
            "De-risks each transition, aligns SKU/defect taxonomies early, and builds local plant trust through progressive wins.",
          bad:
            "Requires carrying lightweight interim coexistence procedures between the local ERP and corporate systems for several months.",
        },
        {
          optionId: "b",
          label: "Day-90 simultaneous ERP/MES/QMS/WMS cutover",
          good:
            "Achieves rapid architectural uniformity if everything somehow goes right.",
          bad:
            "Near-certain disruption to shipments, invoicing, and operator productivity during a sensitive post-acquisition window.",
        },
        {
          optionId: "c",
          label: "Stay isolated and build custom legacy ERP connectors",
          good:
            "Avoids immediate change management on the newly acquired shop floor.",
          bad:
            "Delays inventory/quality controls for years and burns engineering capacity integrating a system scheduled for retirement.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-14",
    role: "it_product_manager",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "To speed up operator logins on shared glove-friendly MES kiosks, a plant supervisor asks you to disable individual badge authentication and configure a single shared line account (e.g., `LINE2_OP`) with no PIN timeout.",
    prompt:
      "Should you approve a shared, non-expiring line login to reduce operator login friction on the MES kiosks?",
    feedback: {
      recommended:
        "No. Shared non-expiring logins destroy non-repudiation for quality sign-offs, scrap approvals, and rework genealogy—creating serious audit and safety risk. Instead, solve the actual friction with fast RFID badge tap-in/tap-out switching and role-scoped auto-lock timers.",
      good:
        "Recognizing that fast badge-tap switching delivers both speed and individual accountability lets you eliminate friction without sacrificing ISO/IATF/FDA traceability.",
      bad:
        "Approving a shared account leaves the plant unable to verify operator certification, training status, or who authorized a quality override during a customer complaint or regulatory audit.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — allow shared non-expiring line logins",
          good:
            "Removes a few seconds of typing when operators wear heavy gloves.",
          bad:
            "Violates basic auditability, hides certification checks (e.g., whether an operator is qualified for that station), and fails regulated-customer audits.",
        },
        {
          optionId: "no",
          label: "No — keep individual identity using fast badge-tap",
          good:
            "Preserves traceable quality/scrap sign-offs and training-matrix validation while removing password-typing friction via tap-to-switch readers.",
          bad:
            "Requires budget and installation time for badge readers if kiosks do not already have them.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-15",
    role: "it_product_manager",
    theme: "decision_making",
    format: "short_text",
    context:
      "Your corporate standard QMS ships a configurable defect-code hierarchy limited to 3 levels. Plant A's Quality Lead demands a 6-level plant-specific custom taxonomy to mirror an old spreadsheet, warning she will refuse to retire the spreadsheet without it.",
    prompt:
      "What crisp decision criterion and compromise path do you propose so cross-plant quality analytics stay comparable without stalling Plant A's adoption?",
    feedback: {
      recommended:
        "Keep the standardized 3-level core taxonomy mandatory across all plants for cross-site Pareto and FPY rollups, and expose an optional free-text/tag sub-detail field for Plant A's local root-cause granularity—reviewing after 90 days whether any tags actually trigger corrective action or merit promotion to core.",
      good:
        "Strong answers preserve cross-plant comparability at the reporting spine, absorb local diagnostic nuance cleanly without schema forks, and put a data-backed sunset review on custom tags.",
      bad:
        "Weak answers either bloat the core QMS into 6 mandatory levels for every operator (tanking floor usability) or let Plant A stay permanently on an offline spreadsheet.",
    },
  },
  {
    id: "pm-mfg-16",
    role: "it_product_manager",
    theme: "leadership",
    format: "long_text",
    context:
      "You are launching a unified WMS/MES barcode workflow across three shifts at a unionized legacy plant where operators have run paper travelers for 22 years. Two influential veteran line leads are quietly coaching crews to keep paper backups 'just in case IT's system crashes,' slowing adoption and creating split-brain records.",
    prompt:
      "Outline your change-management and stakeholder leadership plan to earn trust from veteran line leads and shift crews without issuing heavy-handed top-down mandates. Cover discovery, early champion involvement, shift coverage, training, and how you measure genuine cultural adoption.",
    feedback: {
      recommended:
        "Meet the veteran line leads privately on their shifts—not in a corporate conference room—to validate their real concern (line stops, missing audit proof, blame for IT glitches) rather than labeling them resistant. Invite them to co-design the glove-friendly UI, barcode exception workflow, and documented downtime fallback procedure so they own the contingency plan. Provide side-by-side floor coaches across all three shifts (especially night shift), celebrate quick operator-suggested fixes publicly in tier meetings, and track adoption through clean single-source transactions (declining paper-parallel usage and fewer manual reconciliations) plus direct operator sentiment checks.",
      good:
        "Effective leadership turns informal floor influencers into co-authors of safety and fallback procedures, explicitly respects 2nd/3rd shift realities, and ties change management to concrete UX improvements operators can see immediately.",
      bad:
        "Weak answers escalate veteran leads to HR/management immediately, run only daytime classroom demos, or confiscate clipboards before operators trust the fallback procedure.",
    },
  },
  {
    id: "pm-mfg-17",
    role: "it_product_manager",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Midway through Q3, your internal product team has only enough bandwidth for one major hardware-paired software initiative: (A) deploying barcode-driven WIP tracking in Plant B's high-scrap assembly zone, or (B) upgrading Plant A's already-digitized finished-goods warehouse from barcode handhelds to RFID portals. Plant A's VP is the most vocal executive sponsor.",
    prompt: "Where should you allocate your team's Q3 initiative capacity?",
    options: [
      {
        id: "a",
        label:
          "Fund Plant B's barcode WIP tracking first—addressing unmeasured high-scrap loss where digitization creates step-change visibility—and defer Plant A's RFID upgrade until baseline WIP capture is stable.",
      },
      {
        id: "b",
        label:
          "Fund Plant A's RFID upgrade first to satisfy the loudest VP sponsor and showcase a cutting-edge automation story in the board deck.",
      },
      {
        id: "c",
        label:
          "Procure all RFID portals and barcode scanners for both plants now even though software engineers can only configure one site this year.",
      },
    ],
    feedback: {
      recommended:
        "Option A: prioritize moving a blind, high-scrap process from zero digital visibility to reliable barcode WIP tracking before spending incremental capital optimizing an already-digitized warehouse.",
      good:
        "Allocating scarce manufacturing IT capacity to the largest marginal gap—analog blind spot with active scrap cost versus incremental speedup—maximizes enterprise ROI and audit coverage.",
      bad:
        "Optimizing an already-working warehouse for political visibility leaves severe scrap bleeding untouched, while buying hardware ahead of software readiness burns capex and lets warranties expire in a storeroom.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Prioritize Plant B barcode WIP tracking first",
          good:
            "Targets larger measurable scrap reduction and closes a critical traceability blind spot using proven, lower-cost barcode workflows.",
          bad:
            "Requires transparently framing the opportunity cost to Plant A's VP with hard scrap vs. scan-seconds data.",
        },
        {
          optionId: "b",
          label: "Prioritize Plant A RFID upgrade for executive visibility",
          good:
            "Keeps the most vocal sponsor happy and produces an attractive modernization case study.",
          bad:
            "Leaves Plant B flying blind on scrap and delivers smaller incremental ROI than closing an unmeasured WIP gap.",
        },
        {
          optionId: "c",
          label: "Buy hardware for both plants now, implement later",
          good:
            "Locks in vendor pricing if supply-chain lead times are unusually volatile.",
          bad:
            "Ties up working capital on idle hardware, burns warranty life, and risks buying the wrong scanner/reader specs before discovery finishes.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-18",
    role: "it_product_manager",
    theme: "prioritization",
    format: "yes_no",
    context:
      "Your CMMS maintenance module backlog contains 14 requests. One plant supervisor is pushing hard for a real-time predictive-vibration AI widget on Pump Line 2, even though the plant has not yet standardized basic failure codes or completed 60% of its scheduled preventive-maintenance (PM) work orders on time.",
    prompt:
      "Should you prioritize the predictive-vibration AI widget ahead of fixing PM compliance workflows and standardized failure-code capture?",
    feedback: {
      recommended:
        "No. Predictive maintenance models fail without clean, consistent failure codes and reliable maintenance execution; prioritize foundational PM checklist usability and structured failure logging first so crews actually act on alerts and generate usable training data.",
      good:
        "Sequencing operational discipline and clean asset-failure data ahead of advanced analytics avoids deploying expensive AI dashboards that crews ignore or cannot trust.",
      bad:
        "Shipping a predictive widget on top of 60% PM compliance and dirty failure logs produces noisy false positives, erodes technician trust, and misses cheaper immediate uptime gains.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — build the predictive-vibration AI widget now",
          good:
            "Creates executive excitement around Industry 4.0 and might catch an obvious bearing failure if sensor thresholds are simple.",
          bad:
            "Builds on unreliable asset history and low PM execution, driving alert fatigue and wasted data-science effort.",
        },
        {
          optionId: "no",
          label: "No — fix PM execution and failure codes first",
          good:
            "Raises baseline asset reliability quickly with lower complexity while capturing clean labeled failure data needed for future predictive models.",
          bad:
            "Feels less glamorous than AI in status updates and requires setting firm expectations around digital maturity sequencing.",
        },
      ],
    },
  },
  {
    id: "pm-mfg-19",
    role: "it_product_manager",
    theme: "trade_off",
    format: "short_text",
    context:
      "Engineering proposes adding an offline-first local cache to the shop-floor MES tablet app so operators can keep logging production and scrap during plant Wi-Fi blips. It adds 4 sprints of build time and introduces eventual-consistency conflict resolution when two stations edit the same work order.",
    prompt:
      "Name the specific operational trade-off you would evaluate to decide whether full offline-first caching is worth 4 extra sprints versus a simpler retry-queue or targeted Wi-Fi remediation.",
    feedback: {
      recommended:
        "Compare the actual historical cost of Wi-Fi outages (lost production minutes, unrecorded scrap, and IT support tickets) against 4 sprints of product opportunity cost plus ongoing conflict-resolution bugs—and check whether fixing access-point coverage or adding a lightweight idempotent scan queue covers 95% of blips at a fraction of the complexity.",
      good:
        "Strong answers price both sides: outage frequency/duration in dollars versus deferred roadmap value and sync-conflict risk on shared work orders (lot splits, holds, quantity reversals).",
      bad:
        "Weak answers either chase architectural elegance ('offline-first is always best practice') without checking actual outage logs, or ignore real shop-floor Wi-Fi dead zones where lost scans halt conveyors.",
    },
  },
  {
    id: "pm-mfg-20",
    role: "it_product_manager",
    theme: "evaluation",
    format: "long_text",
    context:
      "Six months after completing a multi-plant rollout of integrated MES, QMS, and WMS barcode workflows (total spend: $680K capex + 1 internal squad), the CFO asks for an honest post-implementation business review before approving Year 2 funding for Maintenance/CMMS expansion.",
    prompt:
      "Design the evaluation scorecard and post-implementation review you would present to the CFO. Specify the leading adoption metrics, lagging operational KPIs (OEE, scrap, first-pass yield, inventory accuracy), counter-metrics that guard against gaming, and the explicit criteria you would use to recommend scaling, tuning, or pausing Year 2 investment.",
    feedback: {
      recommended:
        "Organize the review into four balanced pillars compared against pre-rollout baselines and non-IT control factors: (1) Adoption & data integrity (percentage of lots scanned end-to-end without manual back-entry, paper traveler elimination rate, defect-code completeness); (2) Lagging operational outcomes (OEE delta by site, scrap rate %, first-pass yield %, dock-to-stock cycle time, WMS physical-to-system inventory accuracy); (3) Counter-metrics against gaming (line-stop duration during scans, 'other/misc' defect-code share, post-shift manual adjustment volume, shadow spreadsheet count); and (4) Capital discipline (realized annualized savings vs. $680K baseline, support ticket load per plant, and clear Year 2 gates—scale CMMS where sites hit target adoption and baseline hygiene, tune workflows first where adoption lags, or pause expansion on plants with unresolved master-data or OT stability gaps).",
      good:
        "A CFO-ready review separates genuine software-driven operational value from vanity logins, surfaces uneven plant performance honestly, includes counter-metrics to expose workarounds, and ties Year 2 funding to measurable readiness gates.",
      bad:
        "A weak review highlights only completed sprints, on-time hardware installation, and training attendance—leaving the CFO with no credible evidence of scrap, yield, inventory, or OEE impact.",
    },
  },
];
