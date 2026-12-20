import type { QuizQuestion } from "@/types/quiz";

export const IT_MANAGER_MFG: QuizQuestion[] = [
  {
    id: "itm-mfg-01",
    role: "it_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "During a floor walk, you learn that the Line 3 production supervisor purchased an off-the-shelf tablet app on a plant credit card to replace slow paper work-order sign-offs. Twenty operators are already using it with personal logins, bypassing your MES audit trail and food-safety traceability logs.",
    prompt: "How do you respond to the supervisor and this shadow IT deployment?",
    options: [
      {
        id: "a",
        label:
          "Meet the supervisor on the line to understand the workflow bottleneck, freeze further expansion with a clear traceability rationale, and deliver a time-bound MES mobile fix or sanctioned interim bridge.",
      },
      {
        id: "b",
        label:
          "Revoke network access to the app immediately, notify plant leadership of a compliance breach, and direct operators back to paper forms until the next quarterly IT intake review.",
      },
      {
        id: "c",
        label:
          "Leave the app running untouched for the rest of the quarter since line throughput improved, and revisit integration requirements after peak season.",
      },
    ],
    feedback: {
      recommended:
        "Option A: acknowledge the real shop-floor pain point, contain the traceability risk immediately, and partner with Operations on a sanctioned replacement with a firm delivery date.",
      good:
        "Fixing the underlying friction while protecting audit compliance builds trust with factory supervisors so future needs come to IT first.",
      bad:
        "Heavy-handed shutdowns drive future workarounds underground, while ignoring missing traceability data exposes the plant to serious recall and audit failures.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Understand the bottleneck, contain risk, and ship a sanctioned fix",
          good: "Balances regulatory traceability with practical support for the supervisor's throughput goal.",
          bad: "Requires freeing near-term IT capacity so the interim bridge does not stall.",
        },
        {
          optionId: "b",
          label: "Cut access immediately and revert everyone to paper",
          good: "Stops unlogged production data from accumulating right away.",
          bad: "Antagonizes shop-floor leaders and encourages hidden workarounds during the long intake wait.",
        },
        {
          optionId: "c",
          label: "Leave the shadow app running through peak season",
          good: "Preserves short-term operator convenience with zero disruption to Line 3.",
          bad: "Compounds compliance exposure and makes later migration much harder once habits harden.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-02",
    role: "it_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Your plant runs 24/7, and one of your two MES support engineers just gave notice. Until a replacement is hired and onboarded—at least eight weeks—the Plant Manager asks you to put the remaining senior engineer on continuous solo night and weekend pager duty for all MES and label-printer alerts.",
    prompt:
      "Should you agree to solo 24/7 on-call coverage by that single engineer until the backfill starts?",
    feedback: {
      recommended:
        "No. Solo 24/7 escalation for eight weeks almost guarantees fatigue mistakes and risks losing your last experienced MES engineer. Set up a tiered rotation with alert filtering, documented L1 runbooks for shift leads, and vendor/corporate escalation backup.",
      good:
        "Distributing after-hours risk across automation scripts, empowered L1 floor staff, vendor support, and shared manager coverage protects both uptime and retention.",
      bad:
        "Loading every overnight alert onto one specialist turns a staffing gap into a single point of failure and accelerates a second resignation.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — keep the remaining MES engineer on solo 24/7 duty",
          good: "Provides immediate, familiar expert coverage for critical overnight outages.",
          bad: "Creates severe burnout risk, degraded judgment during line stoppages, and high turnover exposure.",
        },
        {
          optionId: "no",
          label: "No — build tiered coverage with runbooks, vendor backup, and alert pruning",
          good: "Reduces unnecessary wake-ups and spreads load safely while hiring progresses.",
          bad: "Requires temporary executive support to define which non-critical tickets wait until morning.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-03",
    role: "it_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your company acquired two regional plants that still run distinct ERP scheduling tables and custom shop-floor barcode workflows. Corporate leadership wants full standardization within 12 months, but both Plant Directors fear losing local agility and hitting shipment penalties.",
    prompt:
      "In 2–3 sentences, explain how you would frame the 12-month standardization roadmap to gain buy-in from both Plant Directors.",
    feedback: {
      recommended:
        "Anchor standardization on shared business pain—cross-plant inventory visibility, faster vendor support, and backup staffing across sites—while separating non-negotiable core templates (master data, security, reporting) from local line-specific adaptations that stay flexible. Sequence waves around scheduled maintenance shutdowns with clear rollback gates.",
      good:
        "Strong answers connect corporate standardization to tangible plant-level benefits and respect real production constraints rather than issuing a top-down mandate.",
      bad:
        "Weak answers rely purely on corporate authority, promise zero disruption, or treat every local workflow difference as stubborn resistance.",
    },
  },
  {
    id: "itm-mfg-04",
    role: "it_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Over the past ten days, the high-speed packaging line at your primary facility experienced four brief network drops lasting 4–9 minutes each during peak second shift. Controls engineers blame plant IT switches; IT suspects electromagnetic interference near a newly installed palletizer motor or an aging PLC uplink cable. Production has lost 110 pallets of output so far.",
    prompt:
      "Outline your risk assessment and joint incident-command plan to isolate the root cause without causing an unplanned shutdown during peak shift. Address technical diagnostics, IT/OT ownership boundaries, escalation thresholds, and communication with the Plant GM.",
    feedback: {
      recommended:
        "Establish a single incident commander bridging IT networking and OT controls. Assess production, safety, and customer-shipment exposure; deploy passive packet/link-flap monitoring and error-counter logging before making live changes. Schedule intrusive cable or switch replacements during planned changeover windows, define hard rollback criteria and escalation triggers (e.g., >10-minute outage triggers Plant GM + vendor line-down bridge), and deliver concise shift-level status briefs without finger-pointing.",
      good:
        "A disciplined plan separates live observation from intrusive testing, assigns explicit IT vs. OT accountability, and ties escalation directly to line-stoppage risk and shipment deadlines.",
      bad:
        "Blaming the other team, rebooting industrial switches blindly during peak production, or running diagnostics with no rollback plan creates bigger outages and safety hazards.",
    },
  },
  {
    id: "itm-mfg-05",
    role: "it_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Across three distribution-adjacent plants, 180 ruggedized handheld barcode scanners are approaching end-of-support. Repair bills rose 38% this year, and batteries rarely last a full eight-hour shift. Finance capped this year's CapEx budget at 60% of a full fleet replacement.",
    prompt: "Which budgeting and refresh option do you recommend to Operations and Finance?",
    options: [
      {
        id: "a",
        label:
          "Phase the refresh by criticality and failure history—replace the worst 100 units on bottleneck shipping/packing lines now, harvest working parts from retired devices as spares, and lock the remaining 80 units into next year's budget or an operating-lease tranche.",
      },
      {
        id: "b",
        label:
          "Buy 180 consumer-grade tablets in third-party rubber cases immediately to replace the whole fleet within the CapEx cap.",
      },
      {
        id: "c",
        label:
          "Defer the entire purchase until next fiscal year so you can negotiate a single bulk discount across all 180 units.",
      },
    ],
    feedback: {
      recommended:
        "Option A: prioritize bottleneck production lines within the CapEx limit, extend life on low-criticality spares through parts harvesting, and fund wave two cleanly.",
      good:
        "Tying device spend to downtime impact and battery/repair telemetry stretches scarce CapEx without degrading shift productivity.",
      bad:
        "Consumer devices rarely survive forklift vibrations, cold docks, and glove use—inflating total cost via cracked screens and slow camera scanning—while deferring everything lets failure rates spike further.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Phased refresh by bottleneck criticality with harvested spares",
          good: "Immediately stabilizes the highest-cost lines while staying strictly inside the approved CapEx ceiling.",
          bad: "Requires tracking two hardware models and battery chargers during the transition year.",
        },
        {
          optionId: "b",
          label: "Replace all 180 units with consumer tablets in rugged cases",
          good: "Hits a full-fleet refresh inside one fiscal year on paper.",
          bad: "Weak scan engines, poor drop durability, and short OS lifecycles quickly erase upfront savings on the shop floor.",
        },
        {
          optionId: "c",
          label: "Defer all purchases to pursue a future bulk discount",
          good: "Simplifies procurement and keeps this year's CapEx spending lower.",
          bad: "Accepts another year of escalating repair costs, dead-battery delays, and unpredictable shipping stalls.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-06",
    role: "it_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "Your night-shift plant IT technician consistently fixes thermal label-printer jams, scanner drops, and PLC-gateway hiccups quickly, keeping operators happy. However, they skip written ticket notes and shift-handover logs, arguing that typing updates wastes time when lines need to restart.",
    prompt:
      "Should you accept verbal-only handovers from this technician because they restore production fast?",
    feedback: {
      recommended:
        "No. Fast fixes without documented handover hide recurring defects and leave the morning shift blind when the same station fails again. Coach the habit using a frictionless 60-second handover template rather than letting documentation drop.",
      good:
        "Balancing rapid line recovery with minimal, structured logging turns individual heroics into repeatable team knowledge.",
      bad:
        "Rewarding undocumented fixes traps the plant in repeat incidents and creates dangerous dependency on one technician's memory.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — prioritize speed and accept verbal handovers",
          good: "Avoids adding administrative friction for a responsive night-shift technician.",
          bad: "Causes lost context at shift change, duplicate troubleshooting, and invisible repeat failures.",
        },
        {
          optionId: "no",
          label: "No — require lightweight structured handover logs after recovery",
          good: "Ensures morning staff inherit accurate state, root-cause clues, and open follow-ups.",
          bad: "Requires streamlining ticket forms and coaching adoption so logging feels fast, not bureaucratic.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-07",
    role: "it_manager",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "Historical ticket logs show that second shift (3 PM–11 PM) generates 40% of all line-stopping IT incidents, yet it is staffed by a single technician with no cross-trained backup during PTO or sick leave. First shift currently has four generalists.",
    prompt:
      "In 2–3 sentences, explain how you would propose reallocating shift coverage to Plant Operations and HR without hurting first-shift project delivery.",
    feedback: {
      recommended:
        "Present the 40% incident concentration alongside average downtime cost per minute to justify moving one generalist into a staggered mid-shift (e.g., 11 AM–7 PM) or rotating second-shift slot, backed by documented cross-training and shift-differential budgeting. Keep first-shift project velocity intact by shifting routine non-urgent tickets to self-service or automated monitoring.",
      good:
        "Effective proposals use ticket telemetry, cover overlap hours for clean handovers, and address fairness/compensation up front with HR.",
      bad:
        "Weak answers assign someone unilaterally without checking differential policies or fail to connect staffing changes to measurable line-uptime impact.",
    },
  },
  {
    id: "itm-mfg-08",
    role: "it_manager",
    theme: "prioritization",
    format: "long_text",
    context:
      "On Monday at 7:30 AM, four issues land on your desk simultaneously: (1) an automated conveyor-to-WMS interface stalled, holding up outbound truck loading; (2) an ERP customer-billing export failed overnight with month-end close in three days; (3) two receiving bays report weak Wi-Fi forcing manual clipboard tallies; and (4) Corporate Security needs your plant's IAM password-policy exception audit by Friday.",
    prompt:
      "Rank these four items in priority order, assign clear owners/timelines for your team, and explain what you will communicate to each stakeholder so expectations stay realistic.",
    feedback: {
      recommended:
        "1. Stalled conveyor-to-WMS interface (immediate revenue/dock stoppage; all-hands triage + temporary manual bypass if safe). 2. ERP billing export (time-bound financial risk; assign ERP analyst immediately after triage stabilizes dock). 3. Receiving-bay Wi-Fi dead zone (degraded throughput with workaround; schedule afternoon RF check and interim mobile hotspot/batch sync). 4. IAM exception audit (important compliance deadline with slack; block focused mid-week time on Wednesday/Thursday). Communicate concrete ETA checkpoints to Logistics, Finance, Receiving, and Corporate Security without letting any owner discover delays secondhand.",
      good:
        "Strong prioritization weighs live operational stoppage and safety first, then hard external deadlines, while actively managing stakeholder expectations across parallel tracks.",
      bad:
        "Treating every request as P1, chasing the loudest executive email, or letting compliance slip silently without rescheduling damages plant reliability and credibility.",
    },
  },
  {
    id: "itm-mfg-09",
    role: "it_manager",
    theme: "trade_off",
    format: "single_choice",
    context:
      "You are rolling out a redesigned MES downtime-reason entry workflow to 90 shop-floor operators across three shifts. Plant Ops refuses to halt running lines for a full afternoon, but last year's email-only rollout failed when operators guessed error codes for weeks.",
    prompt: "Which training trade-off gives the best adoption with acceptable production impact?",
    options: [
      {
        id: "a",
        label:
          "Run 20-minute hands-on huddles during planned shift overlaps for line leads first, then pair IT floor coaches beside running stations using laminated quick-reference cards during the first two weeks.",
      },
      {
        id: "b",
        label:
          "Mandate a 45-minute video e-learning module for all 90 operators to finish individually on shared break-room PCs before go-live.",
      },
      {
        id: "c",
        label:
          "Convince the Plant GM to shut down all lines simultaneously for a two-hour classroom workshop next Wednesday.",
      },
    ],
    feedback: {
      recommended:
        "Option A: train-the-trainer shift-overlap huddles paired with at-the-line coaching and visual job aids maximize retention while keeping machines running.",
      good:
        "Meeting operators in short, practical bursts on actual terminals eliminates guesswork without incurring massive line-stoppage costs.",
      bad:
        "Break-room videos rarely change muscle memory on noisy factory floors, and full-plant shutdowns destroy schedule attainment for training that could be staggered.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Train-the-trainer huddles plus floor coaches and quick-reference cards",
          good: "Delivers high practical accuracy with minimal schedule disruption across all three shifts.",
          bad: "Requires scheduling IT coaches across night and weekend shifts during launch week.",
        },
        {
          optionId: "b",
          label: "Self-paced e-learning video on break-room PCs",
          good: "Leaves active production schedules completely untouched.",
          bad: "Low completion quality and high go-live error rates because operators cannot practice live scenarios.",
        },
        {
          optionId: "c",
          label: "Simultaneous two-hour plant shutdown for classroom training",
          good: "Guarantees every operator hears identical instructions in a quiet room.",
          bad: "Imposes heavy lost-output cost and fosters resentment toward IT from Production Planning.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-10",
    role: "it_manager",
    theme: "evaluation",
    format: "yes_no",
    context:
      "Your quarterly review shows your plant IT team cut average ticket-resolution time (MTTR) by 28%. However, during a candid conversation, two area supervisors admit they often bypass the help desk and ask OT controls techs or fellow operators to fix minor scanner and printer issues because logging tickets feels slow.",
    prompt:
      "Is the 28% MTTR improvement alone a reliable indicator that plant IT support performance improved?",
    feedback: {
      recommended:
        "No. Shrinking MTTR while unlogged workarounds grow masks hidden downtime and creates survivorship bias in your dashboard. Pair MTTR with repeat-incident rate, first-contact fix rate, unlogged floor-walk feedback, and minutes of IT-attributed line stoppage.",
      good:
        "Triangulating ticket metrics with direct shop-floor health prevents optimizing numbers on a slide deck while operators lose trust.",
      bad:
        "Declaring victory from ticket-only averages hides shadow support load and leaves real floor friction unaddressed.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — faster ticket resolution proves support improved",
          good: "Highlights genuine responsiveness on incidents that do enter the queue.",
          bad: "Ignores bypassed tickets, recurring nuisance bugs, and growing frustration among supervisors.",
        },
        {
          optionId: "no",
          label: "No — combine MTTR with line-stop minutes, repeat rate, and floor surveys",
          good: "Captures actual operational reliability and detects hidden workarounds early.",
          bad: "Requires more effort to gather qualitative feedback from shift leads alongside dashboard data.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-11",
    role: "it_manager",
    theme: "situational",
    format: "short_text",
    context:
      "Bottling Line 1 has been down for 45 minutes with an active timeout error posting filled pallets to ERP. On the noisy production bridge, the Operations Director cuts in angrily and orders your team to reboot the core ERP database right now—even though two other plants share that database and your DBA sees no DB lockup.",
    prompt:
      "Write the 2–3 sentence response you would give on the bridge to steady the room, protect the shared ERP environment, and keep Line 1 moving toward recovery.",
    feedback: {
      recommended:
        "Acknowledge the urgency of Line 1 directly, state clearly that DB health metrics are clean so a blind reboot would take down two other active plants without fixing the interface, and pivot immediately to the targeted middleware/queue check with a tight 10-minute update promise (plus checking safe manual buffering so bottling can resume).",
      good:
        "Calm, fact-based pushback paired with an immediate diagnostic next step and a crisp check-in timer earns executive confidence under pressure.",
      bad:
        "Yielding to panic-driven reboots widens the blast radius across sites, while getting defensive or quoting jargon without an action plan escalates conflict.",
    },
  },
  {
    id: "itm-mfg-12",
    role: "it_manager",
    theme: "problem_solving",
    format: "single_choice",
    context:
      "Three times in the last month, the morning IT shift walked into unexpected printer-queue stalls or dropped VPN tunnels caused by undocumented emergency tweaks left behind by the overnight shift. Morale is fraying as day staff spend their first hour reversing mystery changes.",
    prompt: "Which structural fix should you implement first to break this cycle?",
    options: [
      {
        id: "a",
        label:
          "Institute a mandatory 10-minute overlapping shift handover covering open line risks, emergency config changes made overnight, and pending rollbacks—backed by a simple shared change log.",
      },
      {
        id: "b",
        label:
          "Revoke admin credentials from night-shift technicians so every overnight config change must wait for morning-shift approval.",
      },
      {
        id: "c",
        label:
          "Send a stern group email reminding everyone to update their tickets thoroughly before clocking out.",
      },
    ],
    feedback: {
      recommended:
        "Option A: create a structured, time-boxed handover ritual tied to a lightweight emergency change log so visibility survives shift boundaries without stalling night recoveries.",
      good:
        "Fixing the communication interface between shifts removes friction while preserving overnight autonomy for genuine emergencies.",
      bad:
        "Locking out night staff guarantees longer overnight outages, and reminder emails rarely stick without changing the daily workflow.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "10-minute shift-overlap handover plus lightweight emergency change log",
          good: "Captures exact overnight state quickly while preserving fast line recovery after hours.",
          bad: "Requires adjusting schedules by 10 minutes and enforcing consistency until it becomes habit.",
        },
        {
          optionId: "b",
          label: "Strip admin access from night-shift technicians",
          good: "Eliminates unauthorized overnight configuration drift.",
          bad: "Turns minor night hiccups into multi-hour stoppages or wakes up day engineers constantly.",
        },
        {
          optionId: "c",
          label: "Send a reminder email about ticket hygiene",
          good: "Takes almost no time to issue.",
          bad: "Usually fades within a week because it adds no clear handover checkpoint or format.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-13",
    role: "it_manager",
    theme: "strategic_thinking",
    format: "long_text",
    context:
      "Leadership has approved drafting a three-year Plant IT Modernization Charter covering four manufacturing sites. Today, each plant manages its own flat shop-floor network, buys rugged hardware ad hoc, relies on tribal knowledge for ERP/MES support, and runs separate on-call rosters.",
    prompt:
      "Design the key pillars of your three-year charter: sequencing across Years 1–3, IT/OT security and network segmentation boundaries, hardware lifecycle governance, cross-plant staffing/on-call operating model, and success KPIs you will review quarterly with plant leadership.",
    feedback: {
      recommended:
        "Year 1 (Stabilize & Baseline): inventory assets, deploy unified monitoring/alert hygiene, standardize shift handovers, and segment highest-risk OT lines. Year 2 (Standardize & Consolidate): enforce approved ruggedized device catalog with spare-pool SLAs, roll out shared cross-plant Tier 2 on-call roster, and harmonize core ERP/MES interfaces. Year 3 (Optimize & Automate): predictive device refresh cycles, automated patching in planned windows, and continuous IT/OT resilience drills. Track quarterly KPIs: IT-attributed downtime minutes, repeat-incident rate, alert volume per shift, hardware repair turnaround, and operator CSAT.",
      good:
        "A realistic multi-year charter sequences foundational visibility before standardization and balances corporate scale with plant-floor safety and uptime.",
      bad:
        "Attempting simultaneous rip-and-replace projects across all four plants in Year 1 overwhelms limited staff and undermines plant directors' trust.",
    },
  },
  {
    id: "itm-mfg-14",
    role: "it_manager",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "Your external ERP integrator developed a custom scheduling hotfix for recurring batch-rounding errors. They offer to apply it directly in production during tonight's two-hour Friday changeover window, bypassing the staging environment to 'save a full week of waiting.'",
    prompt:
      "Do you approve deploying the unvalidated ERP hotfix straight into production during tonight's changeover?",
    feedback: {
      recommended:
        "No. An unvalidated scheduling change applied directly to production risks halting Monday morning start-up across every line that reads ERP work orders. Require staging regression testing, a documented rollback script, and clear go/no-go criteria before production deployment.",
      good:
        "Protecting production integrity beats shaving a few days off a non-fatal workaround—especially when vendor code touches core scheduling.",
      bad:
        "Skipping staging transfers the vendor's testing burden onto your factory floor at the start of the production week.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — apply the hotfix tonight without staging validation",
          good: "Potentially resolves the batch-rounding nuisance one week earlier.",
          bad: "Exposes Monday start-up to silent data corruption, bad work orders, and an extended unrecoverable outage.",
        },
        {
          optionId: "no",
          label: "No — require staging validation and a rollback plan first",
          good: "Verifies downstream MES/WMS compatibility before touching live production schedules.",
          bad: "Extends the temporary manual rounding check for one more week.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-15",
    role: "it_manager",
    theme: "decision_making",
    format: "short_text",
    context:
      "Friction between Plant IT and Maintenance continues to delay troubleshooting at the PLC-to-MES boundary. The Maintenance Manager proposes moving one of your technicians to report permanently to Maintenance, while you worry about losing technical governance, security standards, and cross-shift backup.",
    prompt:
      "In 2–3 sentences, explain which reporting/operating model you would decide on—embedded inside Maintenance, fully centralized in IT, or a dotted-line hybrid—and why.",
    feedback: {
      recommended:
        "Adopt a dotted-line hybrid model: the IT-OT liaison stays functionally managed by Plant IT (preserving cybersecurity standards, career progression, patching discipline, and PTO backup coverage) while sitting physically with Maintenance, attending daily maintenance tier meetings, and sharing joint uptime KPIs with the Maintenance Manager.",
      good:
        "This separates daily operational alignment from long-term technical governance so neither safety/security nor responsiveness falls through the cracks.",
      bad:
        "Fully splitting a single specialist into Maintenance isolates them from IT tooling and backup support, while keeping IT siloed preserves the exact boundary friction you need to remove.",
    },
  },
  {
    id: "itm-mfg-16",
    role: "it_manager",
    theme: "leadership",
    format: "long_text",
    context:
      "In recent 1-on-1s, two of your most dependable plant support analysts mentioned they are exhausted after four months of constant overnight SCADA/Wi-Fi false-positive alerts, back-to-back weekend ERP maintenance windows, and informal weekend calls from supervisors. One hinted at actively interviewing elsewhere.",
    prompt:
      "Lay out your 60-day stabilization and retention plan covering immediate workload relief, alert/call hygiene, boundary agreements with Operations, recovery time, and transparent communication with both analysts and leadership.",
    feedback: {
      recommended:
        "Days 1–14: audit the top 10 alert triggers and suppress/tune false positives immediately; enforce a strict single-channel escalation policy (no direct personal texts to analysts); shift non-critical weekend patching out to planned weekday changeovers; grant staggered recovery days without dumping work on peers. Days 15–30: establish shared escalation rules with Plant Ops defining what truly qualifies as line-down after hours; create documented runbooks for common resets so call volume drops structurally. Days 31–60: track alert-per-shift trend transparently in team reviews, advocate for comp/shift-differential adjustments if warranted, and check in weekly on workload sustainability.",
      good:
        "Fast, visible reduction in needless wake-ups paired with protected personal boundaries demonstrates genuine leadership care before talent walks out the door.",
      bad:
        "Offering empty appreciation speeches, one-off gift cards, or promising help 'after the next quarter' confirms that burnout will remain permanent.",
    },
  },
  {
    id: "itm-mfg-17",
    role: "it_manager",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "You receive $140K in unallocated Q3 budget that must be committed before quarter-end. You face three competing needs: (1) a backlog of 18 custom ERP reporting requests from Sales and Planning, (2) 12 aging thermal label printers that cause brief shipping pauses daily, and (3) a cross-training/vendor night-shift retainer to eliminate single-point-of-failure support risk.",
    prompt: "How do you allocate the $140K to deliver the highest operational risk reduction?",
    options: [
      {
        id: "a",
        label:
          "Replace the 12 failing label printers (~$40K), fund the night-shift vendor retainer plus cross-training (~$60K), and apply the remaining ~$40K to the top 4–5 highest-value ERP reports while consolidating duplicates.",
      },
      {
        id: "b",
        label:
          "Spend the entire $140K with the ERP consulting firm to clear all 18 reporting backlog items and keep executive stakeholders delighted.",
      },
      {
        id: "c",
        label:
          "Hold back most of the cash to buy extra spare laptops and monitors for office staff so the funds do not go unused.",
      },
    ],
    feedback: {
      recommended:
        "Option A: eliminate daily shipping friction, remove overnight single-point-of-failure risk, and selectively clear the highest-impact ERP reports.",
      good:
        "A balanced portfolio targets hard downtime and staffing risk first while still delivering visible value to Planning stakeholders.",
      bad:
        "Clearing low-value reports leaves active dock stalls untouched, and buying low-priority office hardware wastes scarce capital meant for plant reliability.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Balanced split: printers + night-shift resilience + top ERP reports",
          good: "Addresses live throughput loss, fragile overnight support, and key business visibility in one quarter.",
          bad: "Requires telling requestors why lower-value ERP reports stay deferred or self-service.",
        },
        {
          optionId: "b",
          label: "Use all $140K to clear the entire ERP report backlog",
          good: "Closes visible stakeholder tickets rapidly.",
          bad: "Ignores daily shipping printer stalls and ongoing overnight support fragility.",
        },
        {
          optionId: "c",
          label: "Purchase surplus office laptops and monitors",
          good: "Easy to procure quickly before quarter-end.",
          bad: "Misallocates capital away from core manufacturing uptime and team resilience.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-18",
    role: "it_manager",
    theme: "prioritization",
    format: "yes_no",
    context:
      "A Plant GM is eager to showcase a new mobile quality-inspection app during a corporate VP visit next Wednesday and pushes you to go live on Monday morning. Readiness checks show only 35% of line leads finished the sandbox walkthrough, and two critical offline-sync defects remain open in testing.",
    prompt:
      "Should you hold Monday's full go-live even though the Plant GM wants it running for the VP visit?",
    feedback: {
      recommended:
        "Yes—hold full production go-live. Launching a quality-inspection app with open offline-sync bugs and untrained line leads risks corrupted QA records and a much worse impression during the VP visit. Offer a tightly scoped pilot demo on one controlled line instead.",
      good:
        "Protecting QA data integrity while proposing a safe pilot showcase lets the GM highlight progress without risking live plant compliance.",
      bad:
        "Shipping broken inspection workflows to hit a presentation date creates floor chaos and invites embarrassing failures directly in front of the VP.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — hold full go-live and propose a controlled single-line demo",
          good: "Prevents lost quality records, shields operators from buggy software, and preserves executive credibility.",
          bad: "Requires a direct, calm pushback conversation with a senior Plant GM ahead of a high-visibility visit.",
        },
        {
          optionId: "no",
          label: "No — launch plant-wide Monday to satisfy the VP visit timeline",
          good: "Temporarily satisfies the GM's desire to show a live rollout date.",
          bad: "Risk of offline data loss, operator confusion, and public rework during the actual executive walkthrough.",
        },
      ],
    },
  },
  {
    id: "itm-mfg-19",
    role: "it_manager",
    theme: "trade_off",
    format: "short_text",
    context:
      "Plant B supervisors rely on a homegrown Excel/Power Automate downtime sheet they built themselves—it is fast and tailored to their presses. Corporate IT mandates migrating Plant B to the standardized MES dashboard, which is more accurate for multi-plant analytics but takes two extra clicks per entry.",
    prompt:
      "In 2–3 sentences, explain the core trade-off you are balancing and how you would manage the transition without losing Plant B's engagement.",
    feedback: {
      recommended:
        "Balance local data-entry speed against enterprise data integrity, maintainability, and cross-plant benchmarking. Bring Plant B supervisors into UAT to streamline the MES click-path or prefill common codes before deprecating the spreadsheet, and run both briefly in parallel so you prove parity before retiring their local tool.",
      good:
        "Recognizing what made the local sheet effective and folding those usability traits into the corporate standard turns reluctant critics into transition advocates.",
      bad:
        "Dismissing the spreadsheet purely as non-compliant or maintaining both systems indefinitely preserves friction or doubles manual entry.",
    },
  },
  {
    id: "itm-mfg-20",
    role: "it_manager",
    theme: "evaluation",
    format: "long_text",
    context:
      "Twelve months after deploying ruggedized tablets and a third-party depot-repair SLA across two stamping plants, unplanned downtime fell slightly (6%), but line leads complain about frequent spare-pool stockouts and repair turnarounds averaging 11 business days against a 5-day contracted SLA. Finance asks whether to renew the vendor contract next quarter.",
    prompt:
      "Design your annual vendor and program evaluation. Specify which operational and financial metrics you will audit, how you will separate vendor failure from internal handling/spare-sizing gaps, and what renewal conditions or alternatives you will present to Finance.",
    feedback: {
      recommended:
        "Audit end-to-end metrics: actual vs. contracted repair turnaround (including shipping lag), repeat-failure rate by defect type (drop damage vs. battery/firmware defect), spare-pool fill rate and buffer math, cost per repair vs. replacement threshold, and shift hours lost waiting for a device. Separate vendor SLA breaches (late bench repair, DOA returns) from internal causes (unreported drops, missing chargers, undersized spare pool). Present Finance three options: conditional renewal tied to SLA credits and quarterly scorecards, right-sized spare pool plus preventive operator handling coaching, or competitive RFP with a local swap-out vendor.",
      good:
        "Data-driven evaluation avoids knee-jerk vendor switching while holding suppliers accountable to contracted turnaround and addressing internal root causes honestly.",
      bad:
        "Renewing automatically because downtime nudged down slightly—or canceling blindly without checking spare-pool sizing—repeats the same stockout pain next year.",
    },
  },
];
