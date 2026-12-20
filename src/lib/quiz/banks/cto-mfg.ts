import type { QuizQuestion } from "@/types/quiz";

export const CTO_MFG: QuizQuestion[] = [
  {
    id: "cto-mfg-01",
    role: "cto",
    theme: "situational",
    format: "single_choice",
    context:
      "At 06:40 AM, your SOC alerts you to confirmed ransomware encryption spreading through corporate Active Directory and the enterprise file shares. Three high-output automotive component plants are currently running full morning shifts, and each plant's MES syncs work orders to corporate ERP over the IT/OT DMZ every 5 minutes. An hour of unscheduled line stoppage costs $110,000 across the three sites.",
    prompt:
      "What is your immediate IT/OT containment decision in the first 15 minutes?",
    options: [
      {
        id: "a",
        label:
          "Sever the IT/OT DMZ conduits at the firewall immediately, let the plants run in autonomous local-MES island mode using buffered schedules, and only reconnect after forensic clearance and clean credential rotation.",
      },
      {
        id: "b",
        label:
          "Keep the DMZ links open on read-only firewall rules so live OEE and ERP inventory visibility continue uninterrupted while the SOC isolates infected corporate endpoints one by one.",
      },
      {
        id: "c",
        label:
          "Issue an immediate emergency stop order to halt all physical production lines across all three plants until the entire corporate network is declared malware-free.",
      },
    ],
    feedback: {
      recommended:
        "Sever the IT/OT DMZ immediately and transition the plants to autonomous local-MES island mode while corporate IT executes incident response.",
      good:
        "Containing lateral movement at the Purdue Level 3.5 boundary protects safety systems, PLCs, and historians from encryption while letting physical production continue safely on local buffers.",
      bad:
        "Leaving any DMZ path open during active AD compromise risks catastrophic OT infection, whereas halting healthy isolated plants destroys revenue unnecessarily if no physical safety threat exists.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Sever IT/OT DMZ and run plants in island mode",
          good:
            "Hard-stops lateral ransomware spread into Level 3/2 OT networks while preserving millions in shift output using buffered work orders and local historians.",
          bad:
            "Creates temporary ERP inventory reconciliation lag and requires manual shift-end paperwork until clean reconnection.",
        },
        {
          optionId: "b",
          label: "Keep DMZ open with read-only rules",
          good:
            "Avoids immediate interruption to executive OEE dashboards and automated ERP order drops.",
          bad:
            "Stolen domain credentials, compromised jump boxes, or exposed SMB/RPC tunnels can still bypass naive rule changes during an active intrusion.",
        },
        {
          optionId: "c",
          label: "Emergency-stop all three plants immediately",
          good:
            "Guarantees zero production-state drift during the breach investigation.",
          bad:
            "Burns massive downtime cost and risks material scrap on heat-treat or continuous lines when disconnecting the OT boundary achieves safe containment without stopping machinery.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-02",
    role: "cto",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A profitable stamping plant runs 1998-era PLCs over legacy Modbus and Profibus networks. The machines have 99.1% mechanical uptime, spare parts are stocked for four more years, and only three veteran controls technicians know the ladder logic. An outside integrator proposes a 'big bang' rip-and-replace of all 14 stamping line PLCs during next month's 10-day summer shutdown so you can stream telemetry to your new cloud lake.",
    prompt:
      "Should you approve the big-bang PLC rip-and-replace during the 10-day shutdown?",
    feedback: {
      recommended:
        "No. Deploy passive, read-only edge protocol gateways (hardware data diodes or SPAN/tap collectors) to extract telemetry safely now, and modernize PLCs line-by-line during scheduled capital overhauls.",
      good:
        "Separating telemetry extraction from deterministic control modernization eliminates the risk of missing startup after shutdown while delivering analytics value in weeks instead of risking a flagship plant.",
      bad:
        "Rewriting undocumented 25-year-old ladder logic inside a 10-day window virtually guarantees commissioning overruns, intermittent cycle faults, and severe customer delivery penalties.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Would eventually standardize hardware on a supported vendor generation and eliminate legacy serial cabling if budgeted over a realistic multi-year line-by-line program.",
          bad:
            "Compressing 14 lines of undocumented safety interlocks and press timing into 10 days creates catastrophic startup risk with almost no short-term operational upside over edge gateways.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Protects plant uptime, avoids scrambling scarce controls talent during peak shutdown, and unlocks machine data quickly via non-intrusive gateways while funding phased PLC upgrades.",
          bad:
            "Leaves underlying legacy control hardware obsolescence unaddressed until each press receives its own dedicated modernization window.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-03",
    role: "cto",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Over the last four years, your company acquired six mid-sized discrete manufacturing plants. Every site runs a different ERP, historian, and PLC naming convention: 'MTR_TMP_01' in Ohio means spindle bearing temperature in Celsius, while 'SPN_T1' in Texas logs coolant temperature in Fahrenheit. Executive leadership wants cross-plant benchmarking and AI anomaly models across all six factories within 12 months.",
    prompt:
      "In 2–4 sentences, describe the architectural governance model you would establish to harmonize data across all six plants without halting local operations.",
    feedback: {
      recommended:
        "Mandate a canonical ISA-95-aligned Unified Namespace (UNS) and versioned payload contract (e.g., Enterprise/Site/Area/Line/Cell/Asset with explicit SI units and timestamps), implemented at each plant's edge gateway so legacy PLC tag names stay untouched.",
      good:
        "Strong answers anchor semantics on ISA-95 hierarchy, enforce unit/timezone normalization at the edge, introduce a lightweight data-governance council spanning IT and OT leads, and decouple producers from consumers via pub/sub brokers rather than brittle point-to-point ETL.",
      bad:
        "Weak answers propose renaming live PLC tags across running plants, dumping raw heterogeneous tags into a central data lake to 'clean later,' or forcing all six plants onto one ERP before delivering any cross-site analytics.",
    },
  },
  {
    id: "cto-mfg-04",
    role: "cto",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A direct competitor in your sector recently suffered a ransomware attack that wiped their OT historians, active HMI servers, and engineering workstations, halting shipments for 22 days and costing $48M in lost margin and expedited freight. Your board asks you for a concrete industrial cybersecurity and ransomware resilience architecture covering your five plants, noting that two sites still run shared Windows jump boxes and store PLC project backups on a corporate network drive.",
    prompt:
      "Outline the prioritized OT resilience architecture, backup strategy, and recovery validation plan you would present to the board for the next 12 months.",
    feedback: {
      recommended:
        "Anchor on Purdue-aligned network segmentation with hardened jump hosts (MFA + session recording + no shared domain creds), passive OT asset/anomaly monitoring, immutable air-gapped golden backups for every PLC/HMI/SCADA project and OS image, and quarterly tabletop plus bare-metal restoration drills measured by verified RTO/RPO.",
      good:
        "Strong answers separate quick-win risk reduction (removing shared credentials, isolating engineering workstations, locking down vendor remote access) from structural investments (micro-segmentation, passive DPI sensors, offline recovery vaults), and explicitly call out plant-specific recovery ordering (safety -> PLCs -> SCADA/historian -> MES -> ERP sync).",
      bad:
        "Weak answers rely solely on corporate EDR/antivirus agents (which can crash or break real-time OT hosts), omit offline recovery of engineering project files, or treat 'having backups on a NAS' as proof of recoverability without timed restore tests.",
    },
  },
  {
    id: "cto-mfg-05",
    role: "cto",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your precision aerospace machining division (AS9100-certified, high-mix/low-volume) needs to replace its paper travelers and disconnected spreadsheets with a modern MES. Two software architects argue you should spend 18 months building a custom in-house MES on TypeScript/Postgres because 'off-the-shelf MES is ugly and rigid.' Your entire software team has 9 engineers, zero experience building regulated shop-floor dispatch engines, and already maintains your customer portal.",
    prompt:
      "Which build-vs-buy path gives the division the strongest risk-adjusted outcome?",
    options: [
      {
        id: "a",
        label:
          "Buy a configurable, AS9100-proven MES for core execution, traceability, and e-DHR workflows; invest your internal engineers in thin integration APIs and differentiated scheduling/customer-visibility extensions.",
      },
      {
        id: "b",
        label:
          "Approve the 18-month custom MES build from scratch so the UI matches internal preferences and you avoid paying annual vendor licensing fees.",
      },
      {
        id: "c",
        label:
          "Extend the existing corporate ERP with heavy custom ABAP/script modifications to act as the shop-floor MES, avoiding a separate vendor altogether.",
      },
    ],
    feedback: {
      recommended:
        "Buy a proven, configurable MES for regulated execution and traceability, while focusing your 9 internal engineers on integrations and truly differentiating customer-facing or analytics capabilities.",
      good:
        "Building commodity regulated manufacturing workflows (lot genealogy, non-conformance holds, electronic signatures, audit trails) consumes years of staffing and creates massive key-person and compliance risk.",
      bad:
        "A greenfield MES underestimates edge cases like rework loops, partial-lot splits, and auditor validation; turning ERP into a real-time shop-floor engine creates sluggish UX and painful ERP upgrade freezes.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Buy configurable MES + custom integration layer",
          good:
            "Accelerates time-to-value, shifts AS9100 compliance plumbing and security patching to the vendor, and keeps your lean engineering team focused on high-leverage extensions.",
          bad:
            "Requires disciplined scope control to avoid expensive vendor professional-services bloat and heavy custom-code forks inside the MES.",
        },
        {
          optionId: "b",
          label: "Build a custom MES from scratch",
          good:
            "Eliminates third-party license fees on paper and offers full UI flexibility.",
          bad:
            "Traps a 9-person team in decade-long maintenance of audit logs, rework genealogy, device drivers, and bus-factor risk while delaying paperless rollout well past 18 months.",
        },
        {
          optionId: "c",
          label: "Heavily customize ERP to act as MES",
          good:
            "Reduces the number of distinct vendor contracts and keeps transactional data inside one database.",
          bad:
            "ERP lacks millisecond/event-driven shop-floor ergonomics, locks you out of clean ERP upgrades, and forces operators back to shadow spreadsheets.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-06",
    role: "cto",
    theme: "leadership",
    format: "yes_no",
    context:
      "At your four plants, controls and automation engineers report to each Plant Manager under Operations, while network, MES, and security engineers report to you in central IT. Friction is growing over firewall changes, PLC backups, and MQTT projects. Your VP of Operations offers to transfer all 18 plant controls engineers into your central IT org immediately if you think it will accelerate IT/OT convergence.",
    prompt:
      "Should you absorb all 18 plant controls engineers into central IT under a single reporting line right now?",
    feedback: {
      recommended:
        "No. Keep day-to-day plant controls engineers embedded with Plant Operations for immediate floor-response and physical safety accountability, while establishing a dotted-line OT architecture/security governance structure, shared KPIs, and joint rotation with central IT.",
      good:
        "Forcing a sudden central-IT takeover often strips plants of urgent shift responsiveness, triggers turnover among veteran controls engineers, and leaves IT blamed for mechanical/electrical downtime it cannot physically manage.",
      bad:
        "An org-chart merge alone does not solve trust, skill gaps, or unclear demarcation—without a clear RACI and shared OT platform team, friction just moves inside your own department.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Enables uniform hiring standards, centralized security enforcement, and clearer enterprise tooling standards across sites over the long run.",
          bad:
            "Risks alienating senior PLC/robotics specialists who dislike corporate IT bureaucracy and slows down 03:00 AM shop-floor fault recovery during critical runs.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Preserves local safety ownership and rapid line-recovery response while letting a lean joint IT/OT platform team standardize architecture, cybersecurity, and reusable integration patterns.",
          bad:
            "Requires sustained executive sponsorship between CTO and VP of Operations so dotted-line standards are actually enforced rather than ignored during crunch quarters.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-07",
    role: "cto",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "You have a $1.4M smart-factory CapEx budget for FY27 across one flagship EV battery-pack assembly facility. Three stakeholders are pitching hard: (1) a $900K AI visual-inspection rig for weld seams (current manual inspection misses defects costing $1.1M/year in warranty claims), (2) $650K in wireless vibration sensors for non-critical conveyor motors, and (3) $350K to deploy industrial edge gateways, structured OT historians, and automated backup storage.",
    prompt:
      "How would you allocate the $1.4M budget, and what ROI or gating rule justifies leaving one proposal unfunded?",
    feedback: {
      recommended:
        "Fund the $900K weld-seam AI visual inspection (gated by a short production-line lighting/false-reject trial) and the $350K OT data/backup foundation ($1.25M total), keeping $150K as commissioning contingency; defer the $650K non-critical conveyor sensor rollout.",
      good:
        "Strong answers tie allocation directly to quantifiable cost-of-poor-quality/warranty payback (~10–14 months on the weld seams), fund the foundational edge/historian/backup layer that multiplies all future AI work, and explicitly deprioritize monitoring non-critical assets with low downtime impact.",
      bad:
        "Weak answers spread money thinly across all three pilots so none reaches production scale, or fund wireless sensors on low-impact conveyors while starving weld-defect containment and core OT reliability.",
    },
  },
  {
    id: "cto-mfg-08",
    role: "cto",
    theme: "prioritization",
    format: "long_text",
    context:
      "Your central manufacturing technology team (12 engineers, 2 OT security architects) supports 8 plants running 24/6. For the next two quarters, the business has submitted five major requests: (1) consolidate two acquired ERPs, (2) deploy OT firewall micro-segmentation at three legacy plants running flat networks, (3) patch unsupported SCADA HMIs that have active internet-exposed vendor modems, (4) automate real-time OEE dashboards for executive reviews, and (5) pilot generative-AI maintenance copilot.",
    prompt:
      "Rank all five initiatives from highest to lowest priority, justify your sequencing against safety/cyber/business risk and team capacity, and state what you will explicitly defer or de-scope.",
    feedback: {
      recommended:
        "1) Immediately eliminate exposed vendor modems and stabilize/patch/isolate unsupported SCADA HMIs (critical safety & breach risk); 2) Execute OT micro-segmentation at the three flat-network plants; 3) Stage/scope ERP consolidation discovery without colliding with peak shipping or patching windows; 4) Automate OEE dashboards only after underlying tag/data hygiene is stable; 5) Defer the GenAI maintenance copilot.",
      good:
        "Strong answers apply explicit risk-first triage (external exposure removal before optimization), avoid running heavy ERP cutovers in parallel with unsegmented OT remediation on a 14-person team, and communicate clear milestones and stop-doing tradeoffs to executive sponsors.",
      bad:
        "Weak answers prioritize visible executive AI pilots or shiny OEE dashboards while known internet-exposed SCADA modems remain open, or commit the 14-person team to executing all five concurrently.",
    },
  },
  {
    id: "cto-mfg-09",
    role: "cto",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Your team is instrumenting 120 CNC machining centers across two rural plants with 10 kHz triaxial spindle vibration sensors to detect tool chatter and bearing wear before part scrap occurs. Each plant shares a single 200 Mbps fiber circuit with ERP, video conferencing, and shipping traffic, and AWS egress/storage quotes for continuous raw waveform streaming hit $42,000 per month.",
    prompt:
      "Which telemetry architecture best balances detection fidelity, bandwidth cost, and reliability?",
    options: [
      {
        id: "a",
        label:
          "Run feature extraction and anomaly inference locally on ruggedized plant-floor edge gateways; stream compact 1-second health summaries continuously to the cloud and buffer short raw-waveform bursts only when an anomaly threshold fires.",
      },
      {
        id: "b",
        label:
          "Stream uncompressed 10 kHz raw vibration waveforms from all 120 spindles straight into cloud object storage 24/7 so data scientists never miss a single sample.",
      },
      {
        id: "c",
        label:
          "Downsample the sensors permanently to 1 sample per minute and store aggregates directly in the central ERP database to eliminate cloud ingestion costs.",
      },
    ],
    feedback: {
      recommended:
        "Process high-frequency signals at the edge for real-time chatter/wear detection, transmit lightweight health metrics continuously, and upload raw waveform bursts only on anomaly events or scheduled training snapshots.",
      good:
        "Edge-first inference survives WAN outages, preserves millisecond chatter detection before tool breakage, and cuts bandwidth and cloud storage spend by 90%+ while still feeding model retraining.",
      bad:
        "Streaming raw 10 kHz feeds saturates rural plant WAN links and explodes cloud spend for mostly healthy steady-state noise; downsampling to 1/min mathematically destroys high-frequency bearing and chatter signatures.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Edge inference + summary telemetry + anomaly raw bursts",
          good:
            "Preserves full diagnostic fidelity when faults happen, works during internet drops, and slashes recurring WAN and cloud storage costs.",
          bad:
            "Requires automated fleet management (OTA model updates, health monitoring) for the edge gateways on the plant floor.",
        },
        {
          optionId: "b",
          label: "Stream all raw 10 kHz waveforms to cloud 24/7",
          good:
            "Gives data scientists an unrestricted historical archive of every spindle rotation.",
          bad:
            "Overwhelms rural plant bandwidth, introduces latency that misses fast tool-break events, and burns $500K+/year storing redundant normal-state noise.",
        },
        {
          optionId: "c",
          label: "Downsample to 1/min into ERP",
          good:
            "Minimizes infrastructure and cloud storage costs immediately.",
          bad:
            "Violates Nyquist sampling requirements for spindle vibration—chatter and bearing frequencies vanish completely, and time-series writes degrade ERP performance.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-10",
    role: "cto",
    theme: "evaluation",
    format: "yes_no",
    context:
      "A global systems integrator pitches a $2.2M photorealistic 3D physics-based 'full-plant digital twin' capable of simulating bottlenecks and energy consumption across your packaging facility. Your internal audit shows that 60% of downtime reason codes are still manually typed as 'Other' at shift end, changeover durations aren't timestamped reliably, and master BOM cycle times haven't been updated in three years.",
    prompt:
      "Should you approve the $2.2M full-plant 3D digital twin engagement this fiscal year?",
    feedback: {
      recommended:
        "No. Reject the $2.2M 3D twin until foundational master data, automated cycle-time capture, and standardized downtime taxonomies are accurate—then start with a lightweight discrete-event simulation on a single bottleneck line.",
      good:
        "A digital twin is only as trustworthy as the live data and physical assumptions feeding it. Fixing BOM drift and automated state capture delivers immediate OEE gains at a fraction of the cost.",
      bad:
        "Buying photorealistic 3D simulation on top of 'Other' downtime codes creates an expensive boardroom demo that plant managers quickly abandon once its predictions diverge from reality.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Can provide compelling executive visualization and layout walkthroughs if limited strictly to a greenfield facility design where real data does not yet exist.",
          bad:
            "Sinks $2.2M into garbage-in/garbage-out modeling before the plant even has reliable cycle-time, BOM, or downtime-reason fidelity.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Prevents an expensive shelfware failure, redirects a fraction of the budget to automated data capture and master-data hygiene, and proves simulation ROI later on one narrow bottleneck.",
          bad:
            "Requires resetting executive expectations that were excited by the vendor's glossy 3D factory demo.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-11",
    role: "cto",
    theme: "situational",
    format: "short_text",
    context:
      "Two years ago, before you joined, the company bought a $6M turnkey robotic assembly cell from a regional automation integrator. During contract negotiation, nobody required delivery of unlocked PLC/robot source code or electrical CAD schematics. Now the integrator is doubling its annual support fee, charging $450/hour for simple SKU changeover edits, and threatening to block access if you hire a competing integrator.",
    prompt:
      "In 2–4 sentences, outline your immediate containment step and the contract standard you will enforce on all future automation CapEx.",
    feedback: {
      recommended:
        "Immediately audit what code/backups you legally own, negotiate a buyout/escrow addendum for unlocked source code and admin passwords while avoiding hostile disruption during peak production, and mandate an engineering acceptance gate on all future CapEx: no final 15–20% retainage payment is released until unlocked PLC/HMI/robot source code, CAD drawings, and BOMs are verified in internal version control.",
      good:
        "Strong answers address both the live commercial hostage situation (checking contract IP clauses, staging leverage around renewals/new orders, avoiding illegal tampering) and the durable prevention gate (escrow + retainage tied to source-code delivery and third-party maintainability).",
      bad:
        "Weak answers suggest cracking vendor passwords without legal review, passively paying the extortion rate indefinitely, or relying solely on verbal promises in future RFPs without tying milestone payments to verified handover.",
    },
  },
  {
    id: "cto-mfg-12",
    role: "cto",
    theme: "problem_solving",
    format: "long_text",
    context:
      "After migrating two bottling plants from local WinCC/Ignition OEE screens to a centralized cloud dashboard via OPC-UA over a shared corporate MPLS/WAN link, plant directors complain that automated OEE reports now show 18% 'phantom micro-stops' that didn't happen on the floor. Production counts also randomly lag or double-count after brief afternoon WAN blips. Line operators no longer trust the dashboards.",
    prompt:
      "Describe your systematic root-cause investigation plan and the architectural fixes you would deploy to eliminate phantom micro-stops and restore operator trust.",
    feedback: {
      recommended:
        "Isolate the failure domain by comparing raw PLC counters, edge OPC-UA subscription timestamps, broker ingestion logs, and cloud dashboard SQL logic. Typical root causes are aggressive heartbeat/staleness timeouts misinterpreted as machine stops during WAN jitter, non-idempotent replay without sequence IDs, or clock skew (NTP drift) between PLCs/edge/cloud. Fix by deploying edge store-and-forward with monotonic sequence IDs and source timestamps, separating connectivity-loss states ('Unknown/Comms Loss') from physical machine-down states, enforcing NTP sync, and reconciling dashboard totals against PLC shift-end counters.",
      good:
        "Strong answers distinguish comms dropouts from real mechanical stops, verify idempotency on reconnect replays, check OPC-UA sampling/deadband settings and clock sync, and include a visible trust-rebuilding step (shadow-running parallel verification with line leads before switching executive KPIs back on).",
      bad:
        "Weak answers simply widen dashboard smoothing windows to hide stops, blame operators for bad data entry, or upgrade WAN bandwidth alone without adding store-and-forward buffering and idempotent ingestion.",
    },
  },
  {
    id: "cto-mfg-13",
    role: "cto",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your industrial manufacturing group operates 4 legacy brownfield plants (each running different heavily customized ERPs and Excel scheduling) plus 2 newly funded greenfield automated plants opening in 18 months. The CEO asks you for a 5-year target architecture blueprint to guide upcoming CapEx and IT hiring.",
    prompt:
      "Which multi-plant architectural strategy best positions the company over five years?",
    options: [
      {
        id: "a",
        label:
          "Build a clean composable core (standardized ERP + ISA-95 UNS + reusable MES/edge templates) on the 2 greenfield plants first, then onboard the 4 brownfield plants incrementally via standardized edge gateways and phased module cutovers.",
      },
      {
        id: "b",
        label:
          "Freeze the greenfield IT design until all 4 legacy brownfield plants finish a 4-year global ERP rip-and-replace so all 6 sites launch simultaneously on one giant platform.",
      },
      {
        id: "c",
        label:
          "Let every plant—both legacy and greenfield—choose and run its own local ERP, MES, and data stack independently to maximize plant-manager autonomy.",
      },
    ],
    feedback: {
      recommended:
        "Prove the standardized core architecture and reusable templates on the 2 greenfield plants first, then migrate the 4 brownfield sites incrementally starting with standardized OT telemetry and high-value MES modules.",
      good:
        "Greenfield sites offer a clean slate without legacy data migration risk to harden your template; phased brownfield adoption avoids betting the entire existing revenue base on a single cutover while steadily eliminating siloed Excel and divergent ERPs.",
      bad:
        "Holding greenfield launches hostage to a 4-year legacy ERP migration kills time-to-market, while total site-by-site autonomy prevents cross-plant scheduling, cybersecurity standardization, and procurement leverage.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Greenfield template first, phased brownfield onboarding",
          good:
            "De-risks the reference architecture without disrupting legacy cash-cow plants, delivers clean data from day one on the new sites, and creates a repeatable playbook for future M&A.",
          bad:
            "Temporarily maintains dual architectures (legacy + target) for a transition window, requiring disciplined API/data-contract bridging.",
        },
        {
          optionId: "b",
          label: "Freeze greenfield until all 4 brownfield ERPs migrate",
          good:
            "Aims for an idealized uniform state at launch.",
          bad:
            "Guarantees greenfield schedule slips, concentrates massive operational risk into a single global cutover, and defers ROI for years.",
        },
        {
          optionId: "c",
          label: "Full independent stack autonomy per plant",
          good:
            "Maximizes speed for individual plant managers solving purely local issues.",
          bad:
            "Multiplies licensing, OT security exposure, and integration overhead while making enterprise capacity balancing and consolidated reporting nearly impossible.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-14",
    role: "cto",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "Your supply-chain VP wants to deploy a pure cloud-only SaaS MES and scheduling suite at a 24/7 continuous-process food plant located in a region that experiences three to four 45-minute ISP outages per year. The vendor confirms that if the internet connection drops, operators cannot scan raw-material batches, verify allergen line-clearances, or print pallet labels until cloud connectivity returns.",
    prompt:
      "Should you accept zero local offline survivability for this cloud-only MES deployment?",
    feedback: {
      recommended:
        "No. Require an edge/on-premise survivability node capable of handling critical execution, allergen/quality gates, batch scanning, and label printing locally during WAN outages with conflict-free sync upon reconnect.",
      good:
        "In 24/7 continuous manufacturing—especially regulated food/pharma—an external fiber cut cannot be allowed to freeze safety checks, batch genealogy, or physical packaging lines.",
      bad:
        "Even 99.9% SaaS uptime does not protect against last-mile ISP cuts, BGP flaps, or regional cloud incidents; losing four hours of food-line execution spoils WIP and breaks regulatory traceability.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Slightly lowers upfront on-site hardware cost and eliminates local server patching.",
          bad:
            "Creates a single point of failure across the public internet for allergen clearance, label printing, and batch execution—turning routine ISP blips into full food-plant stoppages.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Decouples physical production uptime and food-safety compliance from last-mile ISP reliability via local caching/edge execution and dual diverse WAN uplinks.",
          bad:
            "Adds modest edge-appliance hardware and requires verifying offline conflict-resolution behavior during acceptance testing.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-15",
    role: "cto",
    theme: "decision_making",
    format: "short_text",
    context:
      "An AI visual-inspection startup demonstrates 98.4% defect-detection accuracy on a curated batch of 2,000 static lab photos of your molded medical housings. Your VP of Quality wants to skip straight to a $450K plant-wide purchase order across 8 molding presses. Each false reject automatically diverts a good part into locked scrap quarantine, and excessive false stops stall the line.",
    prompt:
      "Name the critical real-world production metric (or gating test) you would require before signing the $450K PO, and explain briefly why lab accuracy alone is misleading.",
    feedback: {
      recommended:
        "Require a shadow-mode live line trial measuring both false-negative (escape) rate and false-positive (false-reject) rate per 1,000 parts under real cycle speed, ambient glare, dust, and resin-lot variation—plus end-to-end inference latency inside the line's takt time.",
      good:
        "Strong answers expose the class-imbalance trap (if 99% of parts are good, a naive model looks 98%+ accurate while missing real defects or causing runaway scrap) and insist on testing precision/recall and false-reject cost directly on the live line without halting production.",
      bad:
        "Weak answers rely on the vendor's overall accuracy percentage, accept static curated photos as proof of line readiness, or only check model confidence scores instead of real scrap/escape dollars.",
    },
  },
  {
    id: "cto-mfg-16",
    role: "cto",
    theme: "leadership",
    format: "long_text",
    context:
      "Two months after deploying connected machine sensors and automated OEE tracking across a legacy stamping facility, sensors keep getting accidentally bumped out of alignment and technicians log cryptic downtime reasons. In an anonymous town-hall survey, veteran operators write that they believe corporate IT is installing 'big-brother surveillance' to track bathroom breaks and cut headcount.",
    prompt:
      "As CTO, how do you lead the technical, governance, and cultural reset needed to turn shop-floor skepticism into active adoption?",
    feedback: {
      recommended:
        "Pause punitive KPI comparisons tied to individuals, visibly shift measurement strictly to machine/process bottlenecks (not operator keystrokes or individual scorecards), partner with respected floor leads on a joint pilot to eliminate their top daily frustrations first (e.g., auto-logging recurring jams, faster spare-parts alerts, less clipboard entry), publish clear data-usage boundaries with HR/Operations leadership, and close the feedback loop by acting quickly on maintenance fixes exposed by the sensors.",
      good:
        "Strong answers demonstrate executive accountability for change management (walking the floor with Operations, reframing technology as 'tool to remove frustration' rather than surveillance, eliminating double-entry paperwork, and proving quick maintenance wins that make shifts easier).",
      bad:
        "Weak answers treat resistance as an HR compliance problem, mandate sensor tamper cameras or disciplinary warnings, or delegate cultural repair solely to slide decks emailed from headquarters.",
    },
  },
  {
    id: "cto-mfg-17",
    role: "cto",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Your medical-device manufacturing plant operates 16 specialized laser-welding and packaging machines controlled by embedded Windows 7 and Windows XP HMI PCs. The OEM vendor is defunct or charges $180,000 per machine for re-validation under FDA 21 CFR Part 11/QSR. You have $220K in annual OT security budget across the site—far below the $2.8M required to replace and re-validate all 16 machines this year.",
    prompt:
      "How should you allocate the $220K budget to manage this end-of-life HMI risk responsibly?",
    options: [
      {
        id: "a",
        label:
          "Apply compensating containment now (VLAN isolation, allow-listed firewalls, USB port locks, offline golden disk images, and passive anomaly monitoring) while funding a multi-year rolling capital replacement plan prioritized by line criticality and failure risk.",
      },
      {
        id: "b",
        label:
          "Force-upgrade all 16 HMIs to Windows 11 in-house over a holiday weekend without vendor validation so the security scanner dashboard turns green.",
      },
      {
        id: "c",
        label:
          "Leave the legacy HMIs on the flat plant network untouched and reserve the entire $220K until corporate approves the full $2.8M replacement in a future budget cycle.",
      },
    ],
    feedback: {
      recommended:
        "Deploy layered compensating controls and offline image backups immediately within the $220K budget, document formal risk acceptance with Quality/Compliance, and schedule phased capital replacement over multiple years.",
      good:
        "In regulated manufacturing, compensating network isolation plus immutable bare-metal restore images radically lowers exploit probability without invalidating FDA-validated equipment or blowing up CapEx.",
      bad:
        "Unvalidated OS upgrades risk bricking proprietary drivers and violating medical regulatory compliance; doing nothing leaves critical production assets completely exposed to trivial worm/USB propagation.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Compensating controls + golden images + phased CapEx",
          good:
            "Contains breach blast radius immediately, preserves regulatory validation, enables rapid disk-image recovery, and converts a $2.8M shock into a predictable multi-year lifecycle program.",
          bad:
            "Leaves underlying EOL operating systems running inside isolated cells until each machine reaches its scheduled capital refresh.",
        },
        {
          optionId: "b",
          label: "Force unvalidated Windows 11 upgrades in-house",
          good:
            "Clears vulnerability-scanner flags for outdated OS versions on paper.",
          bad:
            "High probability of breaking proprietary motion/laser drivers, causing extended downtime, and failing FDA validation audits.",
        },
        {
          optionId: "c",
          label: "Do nothing until full $2.8M CapEx is approved",
          good:
            "Preserves short-term budget cash and avoids touching fragile legacy HMIs.",
          bad:
            "Leaves high-value regulated lines exposed to a single infected USB stick or lateral corporate threat for years.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-18",
    role: "cto",
    theme: "prioritization",
    format: "yes_no",
    context:
      "Mid-year, your board excitedly circulates articles about generative AI and asks your team to build a flagship 'chat with our SOPs and maintenance manuals' copilot over the next 90 days. Meanwhile, an internal readiness check reveals you still lack an accurate OT asset inventory across 5 of your 7 plants and have never tested restoring any PLC or SCADA backup from offline storage.",
    prompt:
      "Should you pause the flagship generative-AI copilot for 90 days to complete OT asset inventory discovery and offline backup restoration drills first?",
    feedback: {
      recommended:
        "Yes. You cannot defend, govern, or safely recover factories you cannot see—complete OT asset inventory and verified offline backup restoration drills first, while transparently communicating the 90-day risk-based sequencing to the board.",
      good:
        "Resilience fundamentals protect the entire revenue stream against existential multi-week outages; once verified, the clean inventory and restored documentation actually make a future maintenance copilot safer and more accurate.",
      bad:
        "Shipping a flashy internal chatbot while five plants have blind asset maps and untested backups demonstrates misaligned executive risk judgment if a ransomware event hits.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Establishes baseline visibility (firmware, network paths, critical single points of failure) and proves you can rebuild downed plants quickly before layering on non-essential AI experiments.",
          bad:
            "Requires a firm, transparent conversation with board stakeholders to reset expectations around the 90-day AI headline.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Delivers a visible boardroom demo and modest knowledge-search convenience on schedule.",
          bad:
            "Leaves five factories exposed to prolonged, unrecoverable downtime with zero verified backups—a career- and company-defining operational risk.",
        },
      ],
    },
  },
  {
    id: "cto-mfg-19",
    role: "cto",
    theme: "trade_off",
    format: "short_text",
    context:
      "You are finalizing technical standards for three upcoming plant expansions. The VP of Maintenance wants to standardize exclusively on one tier-1 PLC/SCADA vendor across every line (faster spare-parts swaps, one programming IDE, unified technician training). Your lead architect warns that this locks the company into steep annual license escalations and prefers mandating open interoperability standards (OPC-UA, MQTT Sparkplug B, containerizable edge apps) allowing multi-vendor equipment.",
    prompt:
      "In 2–4 sentences, articulate the hybrid architectural standard that captures maintenance simplicity while preventing commercial lock-in.",
    feedback: {
      recommended:
        "Standardize hardware at the control layer (PLCs/drives/HMI) per plant or line family to simplify spare parts and maintenance training, but enforce open, vendor-neutral interfaces (OPC-UA / MQTT Sparkplug B) at the data-integration boundary so MES, historians, and analytics stay completely decoupled from any single automation vendor.",
      good:
        "Strong answers draw a deliberate line between physical maintainability (where homogeneity lowers MTTR and spare-parts inventory) and upper-layer data/application openness (where proprietary lock-in hurts most over a 10–15 year plant lifecycle).",
      bad:
        "Weak answers pick an absolute extreme—either accepting end-to-end proprietary lock-in from sensor to cloud, or forcing every line to run a chaotic mix of five PLC brands that multiplies spare parts and confuses night-shift technicians.",
    },
  },
  {
    id: "cto-mfg-20",
    role: "cto",
    theme: "evaluation",
    format: "long_text",
    context:
      "Your company is evaluating acquiring a $95M-revenue contract electronics manufacturer (two facilities, 420 employees). You have 3 weeks to deliver IT/OT technical due diligence before the board votes on the binding offer. Early data-room scans reveal a custom 14-year-old homegrown ERP whose sole author is retiring next year, flat unsegmented plant Wi-Fi shared by guest phones and SMT pick-and-place lines, zero OT monitoring, and no formal disaster recovery tests.",
    prompt:
      "Structure the technical due-diligence risk register, immediate Day-1 to Day-90 stabilization cost estimates/priorities, and deal-level recommendation (proceed with price/escrow adjustment, pause, or walk away) you would present to the board.",
    feedback: {
      recommended:
        "Quantify findings across four lenses—(1) existential operational risk (key-person retiring ERP author, flat SMT Wi-Fi, unverified backups), (2) cybersecurity & customer-audit exposure (electronics OEM/defense/auto flow-down clauses), (3) Day-1 to Day-90 stabilization cost (segment Wi-Fi/OT, retain ERP author on paid transition/documentation contract, deploy offline backups & monitoring, assess transition service dependencies), and (4) 18–36 month integration CapEx (ERP migration and MES alignment). Recommend proceeding only with a valuation haircut or escrow holdback tied to transition-knowledge capture and critical remediation milestones—not an unconditional close.",
      good:
        "Strong answers turn technical debt into concrete financial and deal-structure terms (price adjustment, retention bonus/earn-out for the retiring ERP engineer, Day-1 network isolation budget, customer SLA/security penalty checks) rather than handing the board a vague list of IT complaints.",
      bad:
        "Weak answers focus only on cloud hosting bills or code style, ignore physical plant-floor network risk and the retiring ERP author's bus factor, or give a binary 'buy/don't buy' verdict with no costed stabilization roadmap.",
    },
  },
];
