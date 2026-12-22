import type { QuizQuestion } from "@/types/quiz";

export const IT_OPERATIONS_MANAGER_MFG: QuizQuestion[] = [
  {
    id: "ops-mfg-01",
    role: "it_operations_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "At 02:15 AM during a 24/7 peak production run, the primary MES label-printing server stops responding. Finished pallets are backing up off Packaging Line 3, and the plant manager warns that a full line stop costs $14,000 per hour. Your on-call engineer notes that a secondary standby print server is online but holds print queues that are 10 minutes out of sync.",
    prompt:
      "What is your immediate response as IT Operations Manager?",
    options: [
      {
        id: "a",
        label:
          "Activate the documented line-stop contingency: redirect Line 3 print jobs to the standby server with a quick reconciliation check on the last 10 minutes of pallet IDs, notify the shift lead, and investigate the crashed primary only after production resumes.",
      },
      {
        id: "b",
        label:
          "Keep Line 3 paused until your engineer captures full memory dumps and completes root-cause analysis on the primary server so no diagnostic evidence is lost.",
      },
      {
        id: "c",
        label:
          "Instruct packaging operators to skip barcode labeling and push pallets directly into the staging warehouse to keep the conveyor moving.",
      },
    ],
    feedback: {
      recommended:
        "Restore Line 3 via the standby print server immediately while reconciling the 10-minute pallet-ID gap, then perform forensic root-cause analysis on the isolated primary server offline.",
      good:
        "In 24/7 manufacturing, safe service restoration and traceability come first—preserving uptime without sacrificing serialized barcode integrity.",
      bad:
        "Holding a live line down for forensics burns unnecessary downtime cost, while shipping unlabeled pallets violates traceability, customer compliance, and warehouse inventory controls.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Failover to standby with ID reconciliation",
          good:
            "Minimizes unplanned line-stop minutes, protects pallet traceability through a targeted 10-minute check, and still lets IT analyze the failed primary after isolation.",
          bad:
            "Requires brief coordination between IT and the packaging lead to prevent duplicate or skipped carton labels during the cutover.",
        },
        {
          optionId: "b",
          label: "Hold line down for full root-cause analysis",
          good:
            "Preserves pristine forensic state on the crashed primary server.",
          bad:
            "Trades immediate five-figure-per-hour production losses for diagnostics that can be captured just as well after isolating the host.",
        },
        {
          optionId: "c",
          label: "Bypass labeling to keep conveyors moving",
          good:
            "Avoids an immediate conveyor stoppage for a short window.",
          bad:
            "Creates severe quality-hold rework, broken ERP/MES genealogy, and potential customer shipment rejections downstream.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-02",
    role: "it_operations_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "During the 06:00 AM shift-based IT helpdesk handover, the outgoing night-shift technician mentions casually: 'Forklift RF middleware froze again around 03:40 AM, restarted the Windows service and scans came back.' Checking the last six weeks of handover emails reveals this exact manual restart has occurred 14 times, usually logged as 'Info only — cleared in 4 minutes.'",
    prompt:
      "Should you mandate formal Problem Management tracking and ban unlogged service restarts as a closed fix?",
    feedback: {
      recommended:
        "Yes. Recurring silent restarts hide systemic defects (memory leaks, expiring session pools, or DB index contention) that eventually evolve into a hard mid-shift warehouse stoppage.",
      good:
        "Formalizing the pattern assigns engineering ownership, ties restarts to incident timestamps, captures diagnostic dumps before recovery, and drives a permanent fix while keeping the known workaround available.",
      bad:
        "Treating chronic manual restarts as normal noise guarantees alert fatigue, blinds leadership to real MTBF degradation, and risks a prolonged outage when a restart stops working.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Converts tribal shift-handover folklore into measurable operational reliability and exposes the true root cause before peak shipping season.",
          bad:
            "Adds short-term ticket discipline and engineering hours to instrument the RF middleware and coordinate a vendor patch.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Keeps night-shift ticket counts artificially low in the immediate week.",
          bad:
            "Masks eroding middleware stability and leaves the plant exposed to an unrecoverable hang during maximum dock throughput.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-03",
    role: "it_operations_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your plant operates 220 ruggedized handheld barcode scanners and 35 forklift-mounted vehicle terminals across three 8-hour shifts. Battery swelling, cracked touchscreens, and discontinued vendor charging cradles have pushed annual break/fix spend up 48%, and Finance just rejected a single-year capital replacement request.",
    prompt:
      "In 1–2 sentences, describe the ruggedized hardware lifecycle strategy you would pitch to Finance to stabilize plant uptime and spending.",
    feedback: {
      recommended:
        "Move to a rolling multi-year cohort refresh (replacing 25% of devices annually, starting with the worst failure cohorts and end-of-life models) paired with an OpEx ruggedized Device-as-a-Service contract and a small hot-spare pool backed by downtime-avoidance metrics.",
      good:
        "Strong answers smooth CapEx spikes into predictable annual tranches, target high-failure/unsupported shift equipment first, standardize accessories across models, and justify spend with repair plus lost-scan-time data.",
      bad:
        "Weak answers repeat the lump-sum request, run mission-critical scanners until total failure, or ignore battery degradation, OS security end-of-life, and spare-cradle compatibility.",
    },
  },
  {
    id: "ops-mfg-04",
    role: "it_operations_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "The main plant server room and six shop-floor IDF closets rely on aging UPS units backed by a single diesel generator. Production targets require core MES and ERP-connector availability within 30 minutes of a utility outage (RTO) with zero lost completed-batch records (RPO ≈ 0). Past disaster recovery tests only pressed the UPS 'self-test' button once a year without dropping utility load or validating graceful shutdown scripts.",
    prompt:
      "Outline the phases and measurable validation criteria for a full backup-power and UPS DR drill during the next scheduled plant shutdown.",
    feedback: {
      recommended:
        "1) Pre-drill preparation: inspect battery health/runtime curves, verify diesel fuel levels and auto-transfer switch (ATS) wiring, document shutdown/startup dependency order (SAN → hypervisors → DB/MES → edge PLCs/gateways), and assign spotters at each IDF closet. 2) Live utility-fail simulation: drop main breaker during scheduled maintenance window, verify UPS ride-through with zero dropped packets on core OT switches, and time generator start and ATS lock-in (target <15–30 seconds). 3) Extended soak & graceful shutdown test: run representative load for 45–60 minutes, monitor thermal/HVAC behavior, and trigger automated graceful shutdown on non-critical racks if fuel/battery thresholds are simulated. 4) Recovery & data integrity check: restore utility power, verify clean ATS failback, confirm MES/ERP batch sequence integrity (zero lost/duplicate records), and validate total cold-recovery time against the 30-minute RTO. 5) Post-drill action log: record battery cells needing replacement, unpowered IDF switches, and runbook timing gaps with owners and deadlines.",
      good:
        "Strong plans test true end-to-end load transfer (including HVAC and floor IDF closets), define exact dependency sequencing and data-integrity checks, respect safety/lockout procedures, and turn every failure into a tracked remediation item.",
      bad:
        "Weak plans rely on software self-tests, omit shop-floor IDF closets or HVAC cooling loads, skip batch-record integrity verification, or fail to schedule the drill inside a safe maintenance window with rollback readiness.",
    },
  },
  {
    id: "ops-mfg-05",
    role: "it_operations_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Next Saturday offers your only 4-hour scheduled changeover maintenance window between two high-volume customer runs. Three tasks are queued: (1) core plant-floor switch firmware upgrade fixing a known spanning-tree flap bug that caused two brief micro-stops this month (estimated 90 minutes + rollback), (2) non-urgent Windows feature update on 40 office PCs (60 minutes), and (3) mandatory OT firewall security patch addressing a high-severity vulnerability exposed only to the plant DMZ (90 minutes + validation). Total estimated work exceeds the 4-hour window if any single task hits a snag.",
    prompt:
      "How should you sequence and commit work for Saturday's changeover window?",
    options: [
      {
        id: "a",
        label:
          "Execute the OT firewall patch and the core switch firmware upgrade sequentially with strict go/no-go checkpoints and pre-staged rollback configs, and move the office PC feature update to a weekday evening outside production changeovers.",
      },
      {
        id: "b",
        label:
          "Attempt all three tasks simultaneously across different technicians to clear the entire backlog inside the 4-hour window.",
      },
      {
        id: "c",
        label:
          "Run only the office PC feature update because it is the lowest-risk task and defer both OT infrastructure changes until the next quarterly shutdown.",
      },
    ],
    feedback: {
      recommended:
        "Prioritize the OT firewall patch and core switch firmware upgrade sequentially with hard rollback cutoffs inside the changeover window, and decouple corporate PC updates into their own low-risk evening window.",
      good:
        "Separating corporate office patching from plant-floor changeover windows reduces blast radius, preserves rollback buffer time, and resolves both security exposure and active micro-stop instability.",
      bad:
        "Running overlapping core-network and firewall changes creates compounding troubleshooting risk, while using scarce line downtime for office PCs wastes the window and leaves production risks open.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Prioritize firewall + switch sequentially; move office PCs",
          good:
            "Focuses precious changeover time exclusively on plant-impacting risks, keeps changes isolated for clear rollback, and maintains a realistic safety buffer before Sunday startup.",
          bad:
            "Leaves office PC updates running in a separate cycle, requiring minor follow-up scheduling with the desktop support team.",
        },
        {
          optionId: "b",
          label: "Run all three tasks in parallel",
          good:
            "Looks efficient on a project schedule if nothing goes wrong.",
          bad:
            "Eliminates fault isolation—if connectivity drops mid-window, teams waste critical minutes figuring out whether the switch firmware, firewall patch, or traffic surge caused it.",
        },
        {
          optionId: "c",
          label: "Run only office PC updates; defer OT work",
          good:
            "Virtually eliminates the chance of overrunning Saturday's changeover window.",
          bad:
            "Leaves both a known spanning-tree production instability and a high-severity DMZ firewall exposure unaddressed for months.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-06",
    role: "it_operations_manager",
    theme: "leadership",
    format: "short_text",
    context:
      "After a 3-hour outage on Assembly Line 2, plant OT controls engineers accuse IT of pushing an unannounced port-security change, while IT technicians blame controls engineers for plugging in an unauthorized unmanaged switch. Both teams have stopped sharing maintenance calendars directly.",
    prompt:
      "In 1–2 sentences, describe the leadership action you would take first to repair IT–OT trust and prevent repeat finger-pointing.",
    feedback: {
      recommended:
        "Facilitate a blameless joint IT–OT post-incident review anchored on shared timeline logs, establish a single cross-team change notification channel for shop-floor network ports, and co-own a documented asset-change checklist before any future line work.",
      good:
        "Strong leaders de-escalate conflict with objective evidence, unite both teams around a shared goal (safe, predictable line uptime), and institutionalize lightweight collaboration rituals rather than picking a side.",
      bad:
        "Weak answers escalate punishment, defend IT defensively without inspecting logs, or let the two teams operate in siloed calendars where surprise outages will keep happening.",
    },
  },
  {
    id: "ops-mfg-07",
    role: "it_operations_manager",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "In your high-bay raw-materials warehouse, forklift tablets and two autonomous guided vehicles (AGVs) repeatedly drop Wi-Fi connections along Aisles 7–12 behind dense steel racking, triggering 15–20 manual recovery dispatches per shift. You have a $45,000 Q3 budget and a 6-week window.",
    prompt:
      "How should you allocate the budget and engineering effort to solve the dead zones?",
    options: [
      {
        id: "a",
        label:
          "Commission a proper predictive and active-on-site RF heat-map survey of the loaded racking aisles, then invest the remaining budget in targeted directional aisle antennas, tuned roaming thresholds, and post-install validation drives.",
      },
      {
        id: "b",
        label:
          "Buy as many identical omnidirectional access points as $45,000 allows and mount them at max transmit power on every alternate ceiling beam without a survey.",
      },
      {
        id: "c",
        label:
          "Immediately halt Wi-Fi fixes and launch a greenfield private 5G network project expected to take 9–12 months and exceed $250,000.",
      },
    ],
    feedback: {
      recommended:
        "Fund an active RF site survey under real steel-racking load first, then deploy targeted directional aisle antennas and calibrated roaming profiles within the $45,000 budget, validating AGV handoffs before sign-off.",
      good:
        "Steel shelving causes severe multipath interference and attenuation; engineering from measured RF data fixes roaming root causes permanently at a fraction of the cost of guesswork or premature private-5G migration.",
      bad:
        "Blasting omnidirectional APs at max power worsens co-channel interference and sticky-client drops, while jumping to private 5G misses both the budget and the 6-week operational pain.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Active RF survey + directional aisle antennas",
          good:
            "Directly addresses multipath reflections and rack attenuation, tunes client roaming for moving AGVs, and stays inside the $45K / 6-week constraint.",
          bad:
            "Requires 3–5 days of upfront survey and aisle-access scheduling with warehouse supervisors before hardware mounting begins.",
        },
        {
          optionId: "b",
          label: "Unplanned ceiling APs at max power",
          good:
            "Deploys hardware quickly with zero upfront survey spend.",
          bad:
            "Frequently degrades warehouse Wi-Fi further by causing co-channel interference and making AGVs cling to distant high-power ceiling radios.",
        },
        {
          optionId: "c",
          label: "Abandon Wi-Fi for private 5G",
          good:
            "Offers deterministic cellular handoffs as a potential long-term architecture for massive automated sites.",
          bad:
            "Blows past the approved budget and timeline, requires new SIM/endpoint hardware, and leaves Aisles 7–12 broken for nearly a year.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-08",
    role: "it_operations_manager",
    theme: "prioritization",
    format: "long_text",
    context:
      "At Monday 06:15 AM shift startup, four alerts hit your operations queue simultaneously with only two senior engineers currently on site: (A) ERP-to-dock shipping manifest interface is stalled, blocking outbound trucks; (B) EDR flagged suspected malware on a Quality Lab SPC workstation that connects to the plant LAN; (C) Plant 2 Process Historian database disk is at 96% free-space exhaustion (~6 hours left before logging stops); and (D) two breakroom digital signage TVs are stuck on a blank screen.",
    prompt:
      "Rank these four items from P1 to P4, assign your two engineers, and justify the exact triage order based on safety, security containment, and production impact.",
    feedback: {
      recommended:
        "P1 (Immediate security containment): Isolate Quality Lab SPC workstation (B) via EDR network containment—takes minutes to stop potential lateral spread onto OT/plant systems without erasing forensic state. P1/P2 (Immediate business stoppage): Assign Engineer 1 to restore the ERP shipping manifest interface (A) to clear outbound truck queues and avoid missed customer SLAs. P2 (Prevent imminent outage): Assign Engineer 2 (immediately after isolating B) to clear/expand Plant 2 Historian storage (C) well before the 6-hour cliff so batch compliance logging never halts. P4 (Low impact): Log breakroom signage TVs (D) for desktop support later today with zero senior-engineer time spent now.",
      good:
        "Top responses distinguish quick containment (isolating B before it becomes a plant-wide ransomware crisis) from active revenue blockage (A), proactive cliff prevention (C), and cosmetic noise (D), while clearly assigning the two limited engineers.",
      bad:
        "Weak responses ignore the active EDR alert on a plant-connected PC, burn a senior engineer on breakroom TVs, or let the Historian hit 100% disk and halt regulatory/quality recording.",
    },
  },
  {
    id: "ops-mfg-09",
    role: "it_operations_manager",
    theme: "trade_off",
    format: "yes_no",
    context:
      "A newly disclosed OS vulnerability affects 18 legacy Windows Server/LTSC hosts driving a certified pharmaceutical-grade packaging line. The OEM vendor states that installing the Microsoft patch immediately voids line validation until full IQ/OQ/PQ re-qualification is completed during the quarterly shutdown 7 weeks away. The hosts sit behind a segmented OT firewall with no internet access.",
    prompt:
      "Should you accept the temporary risk of deferring the OS patch for 7 weeks while immediately applying compensating controls (strict VLAN allowlisting, disabled SMBv1/remote ports, USB lockdown, and heightened SIEM monitoring)?",
    feedback: {
      recommended:
        "Yes. In validated manufacturing environments, blind emergency patching can illegally invalidate production compliance and halt output for weeks; formally documented risk acceptance plus strong compensating controls protects both security and regulatory continuity until the validated shutdown window.",
      good:
        "Weighing regulatory validation, exploit reachability inside a segmented OT zone, and layered compensating controls reflects mature IT/OT risk management—not blind checkbox compliance.",
      bad:
        "Forcing an unvalidated patch on certified equipment can cause immediate compliance violations, scrap entire batches, or crash legacy OEM software, while doing nothing for 7 weeks leaves avoidable exposure.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Maintains GMP/OEM validation status while measurably shrinking the attack surface through firewall allowlists, disabled legacy protocols, and active monitoring, backed by executive sign-off.",
          bad:
            "Leaves the underlying OS binary unpatched for 7 weeks, so discipline around removable media, vendor jump hosts, and monitoring alerts becomes non-negotiable.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Eliminates the specific CVE binary signature immediately.",
          bad:
            "Triggers unvalidated production risk, potential OEM warranty voiding, and forced line shutdown for emergency re-qualification.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-10",
    role: "it_operations_manager",
    theme: "evaluation",
    format: "single_choice",
    context:
      "Your cloud-hosted MES vendor is up for annual contract renewal. Their executive report proudly highlights '99.5% monthly availability,' meeting the contract SLA. However, your plant records show two 90-minute unplanned outages during peak Friday shipping shifts that cost over $110,000 in overtime and expedited freight—each neatly inside the vendor's allowed 3.6 hours/month downtime budget.",
    prompt:
      "How should you evaluate this vendor and reshape the SLA before signing the renewal?",
    options: [
      {
        id: "a",
        label:
          "Reject flat monthly uptime averages as the sole metric; add shift-weighted availability tiers (e.g., 99.95% during active production hours), hard MTTR escalation windows, root-cause delivery deadlines, and meaningful service credits tied to peak-shift line stops.",
      },
      {
        id: "b",
        label:
          "Renew automatically on the existing terms since the vendor technically met 99.5% monthly availability.",
      },
      {
        id: "c",
        label:
          "Terminate the MES vendor immediately and begin writing an in-house MES replacement before next quarter.",
      },
    ],
    feedback: {
      recommended:
        "Keep the vendor relationship constructive while renegotiating the SLA around production-window uptime, strict peak-shift MTTR commitments, mandatory RCA turnaround, and meaningful financial remedies.",
      good:
        "Evaluating vendors against actual plant business impact—not diluted 24×7 monthly percentages—aligns vendor engineering urgency with your factory's cost of downtime.",
      bad:
        "Accepting misleading averages institutionalizes Friday line stops, whereas ripping out an entire MES in one quarter introduces massive operational risk and cost.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Renegotiate shift-weighted SLAs, MTTR & credits",
          good:
            "Directly ties vendor accountability to active production hours, forces faster executive escalation during peak runs, and uses real plant loss data in renewal leverage.",
          bad:
            "May result in a modest fee increase or pushback from the vendor if they lack true multi-zone failover architecture.",
        },
        {
          optionId: "b",
          label: "Renew automatically on current terms",
          good:
            "Requires zero procurement effort this quarter.",
          bad:
            "Leaves the plant absorbing six-figure overtime hits while the vendor continues reporting green SLA dashboards.",
        },
        {
          optionId: "c",
          label: "Cancel immediately and build in-house",
          good:
            "Signals frustration with recurring outages.",
          bad:
            "Replaces a solvable SLA gap with a multi-year, high-risk custom software program that could destabilize every production line.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-11",
    role: "it_operations_manager",
    theme: "situational",
    format: "yes_no",
    context:
      "A CNC machine builder's field technician asks your production supervisor to run a temporary Ethernet patch cable directly from a corporate-office wall jack into a CNC controller cabinet on the OT floor so the technician can pull diagnostic logs from their laptop right now. The supervisor messages you: 'Takes 5 minutes, I'll unplug it before dinner—OK?'",
    prompt:
      "Should you refuse the direct corporate-to-OT bridge and require the sanctioned DMZ jump host or air-gapped transfer workflow instead?",
    feedback: {
      recommended:
        "Yes. 'Temporary' flat bridges between corporate IT and plant-floor OT routinely stay plugged in, bypass firewall segmentation, expose unpatched CNC controllers to lateral malware, and create immediate audit failures.",
      good:
        "Holding the boundary—while swiftly offering the approved DMZ jump host or scanned USB transfer path—protects the plant without blocking the vendor's legitimate repair.",
      bad:
        "Approving ad-hoc patch-cable bypasses defeats years of network-segmentation investment and hands an unmanaged external laptop direct Layer-2 access to physical production machinery.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Preserves Purdue/IEC 62443 zone separation, ensures vendor file transfers are logged and malware-scanned, and avoids setting a dangerous precedent for future shortcuts.",
          bad:
            "May add 15–25 minutes of setup friction right now, so IT must provide responsive support on the sanctioned jump-host process.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Only saves a few minutes of immediate convenience for the field technician.",
          bad:
            "Creates an unmonitored lateral-movement path from corporate email/phishing or a contractor laptop straight into physical CNC controllers.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-12",
    role: "it_operations_manager",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Over the past three weeks, high-speed optical vision cameras on Bottling Line 1 have triggered sporadic 'inspection timeout' rejects—roughly 40–60 times per shift. Neither the camera vendor nor the MES team sees hard server crashes, and CPU utilization looks normal at 35%. Line operators are beginning to turn down camera sensitivity just to stop nuisance micro-stops.",
    prompt:
      "Lay out a structured troubleshooting plan to isolate the intermittent latency spikes and stop operators from bypassing quality checks.",
    feedback: {
      recommended:
        "1) Immediate quality protection: pause unauthorized sensitivity adjustments with the Quality Manager and set clear temporary escalation rules so defective bottles never slip out. 2) Timestamped correlation: synchronize NTP clocks across cameras, industrial switches, and the MES server, then overlay exact timeout timestamps against shift schedules, batch-report jobs, backup runs, and forklift/crane activity. 3) Layer-by-layer capture: inspect industrial switch interface error/CRC counters, multicast/broadcast storm metrics, PoE budgets, cable EMI near high-voltage motor drives, and NIC ring-buffer drops on the MES ingest host. 4) Application/DB check: capture packet traces (SPAN port) during peak timeout windows and check MES database locks or disk I/O wait spikes (which hide behind low average CPU). 5) Controlled fix & verify: remediate the proven bottleneck (e.g., shielded cabling, dedicated vision VLAN/QoS, or staggered DB maintenance), then track timeout counts across all three shifts for 7 days before closing.",
      good:
        "Strong answers combine immediate quality governance with disciplined, synchronized Layer 1–7 telemetry (EMI/cables, switch drops, NTP alignment, DB/storage wait) rather than random reboots.",
      bad:
        "Weak answers blindly replace cameras or servers without packet/counter evidence, ignore EMI on factory floors, or tolerate operators weakening inspection thresholds.",
    },
  },
  {
    id: "ops-mfg-13",
    role: "it_operations_manager",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your 15-year-old stamping plant still runs on a flat Layer-2 network where corporate laptops, badge readers, IP cameras, PLCs, and MES terminals all share the same subnet. Leadership wants to modernize connectivity for future IIoT sensors while preparing for cyber-insurance renewal.",
    prompt:
      "Which target network architecture provides the right balance of OT resilience, security, and maintainability?",
    options: [
      {
        id: "a",
        label:
          "Adopt a zoned Purdue/IEC 62443 architecture: separate corporate IT, an industrial DMZ (historian mirrors, patch servers, vendor jump hosts), and cell-level OT VLANs with deny-by-default firewall conduits, rolled out line-by-line during planned changeovers.",
      },
      {
        id: "b",
        label:
          "Keep the flat subnet to avoid complexity and rely solely on endpoint antivirus installed on Windows PCs.",
      },
      {
        id: "c",
        label:
          "Move every PLC directly onto a public cloud VPN tunnel with no local DMZ or on-site buffering so all logic is monitored centrally.",
      },
    ],
    feedback: {
      recommended:
        "Implement phased zone-and-conduit segmentation (corporate IT, industrial DMZ, and isolated OT production cells) aligned to the Purdue Model / IEC 62443, migrating one line at a time during scheduled changeovers.",
      good:
        "Zone-and-conduit design contains ransomware blast radius, satisfies cyber-insurance auditors, supports future IIoT gateways safely via the DMZ, and keeps lines running locally even if corporate IT or WAN drops.",
      bad:
        "Flat networks let one phishing click stop every press in the building, while direct cloud-to-PLC tunnels violate safety/latency requirements and collapse during ISP outages.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Phased Purdue/IEC 62443 zones + industrial DMZ",
          good:
            "Limits blast radius per line, enables safe data sharing via the DMZ historian, meets insurer mandates, and avoids a risky big-bang cutover.",
          bad:
            "Requires accurate asset/flow discovery upfront and careful coordination across multiple scheduled changeover windows.",
        },
        {
          optionId: "b",
          label: "Keep flat network + endpoint AV only",
          good:
            "Avoids immediate switch/firewall reconfiguration work.",
          bad:
            "Leaves headless PLCs, HMIs, and legacy devices completely unprotected—many cannot run modern AV—and risks cyber-insurance non-renewal.",
        },
        {
          optionId: "c",
          label: "Connect PLCs directly to cloud VPN",
          good:
            "Attempts centralized visibility without building a local DMZ.",
          bad:
            "Introduces external attack paths directly into Level 1 control hardware and creates unacceptable operational dependency on internet uptime.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-14",
    role: "it_operations_manager",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "Three weeks before an IATF 16949 / ISO 27001 surveillance audit, your internal dry run reveals two gaps: shop-floor HMI kiosks still have active open USB ports used occasionally to load recipe spreadsheets, and backups of PLC ladder logic sit on the same Active Directory-joined file share with no immutable offline copy.",
    prompt:
      "Should you escalate both items as pre-audit remediation priorities and document interim compensating controls if full automation cannot finish before the auditor arrives?",
    feedback: {
      recommended:
        "Yes. Open shop-floor USB ports and mutable, AD-joined PLC backups are classic high-severity ransomware and audit findings; remediating them now—or presenting verified lockouts plus an active remediation plan with milestones—materially lowers both risk and audit non-conformance severity.",
      good:
        "Auditors reward transparency backed by evidence: immediately creating an offline/immutable PLC backup copy and restricting USB mass-storage via policy or physical locks proves operational control.",
      bad:
        "Hoping the auditor won't inspect a shop-floor HMI or backup architecture invites a major non-conformance and leaves the plant with zero guaranteed recovery if ransomware encrypts the file share.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Closes the single biggest recovery gap (immutable PLC/recipe backups), cuts rogue-USB malware risk, and demonstrates mature ISO/IATF readiness to the auditor.",
          bad:
            "Requires short-term coordination with manufacturing engineers to move recipe loading to a controlled, scanned network share.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Avoids pre-audit workflow changes for operators who are used to carrying USB drives.",
          bad:
            "Exposes the plant to catastrophic unrecoverable PLC loss during a cyber incident and risks a failed certification audit.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-15",
    role: "it_operations_manager",
    theme: "decision_making",
    format: "short_text",
    context:
      "A major automotive customer is visiting your plant next Wednesday for a formal line-readiness audit. Your network lead requests a $9,500 Sunday overtime window to apply a non-critical firmware update to redundant distribution switches that have been running stably for 14 months with zero known high-severity vulnerabilities.",
    prompt:
      "In 1–2 sentences, state your go/no-go decision and the reasoning behind it.",
    feedback: {
      recommended:
        "No-go: defer the non-critical firmware update until after Wednesday's customer audit. Avoid introducing unnecessary change risk and overtime expense on stable redundant hardware right before an external inspection when there is no urgent security or reliability trigger.",
      good:
        "Disciplined IT operations managers protect high-visibility business milestones by refusing low-value changes during sensitive windows and scheduling routine currency updates inside standard changeover plans.",
      bad:
        "Weak answers rubber-stamp weekend overtime out of habit or approve discretionary switch updates days before a major customer visit with no risk-adjusted payoff.",
    },
  },
  {
    id: "ops-mfg-16",
    role: "it_operations_manager",
    theme: "leadership",
    format: "long_text",
    context:
      "Your plant runs a 3-shift IT support desk (Day 06:00–14:00, Swing 14:00–22:00, Night 22:00–06:00). Over the last quarter, three P2 incidents dragged past 18 hours because incoming shifts never saw half-finished vendor escalations, unacknowledged UPS warnings, or temporary bypasses applied by the outgoing crew.",
    prompt:
      "Design a standardized shift-based IT helpdesk handover protocol that ensures seamless continuity across A/B/C crews.",
    feedback: {
      recommended:
        "1) Structured 10-minute overlapping sync (verbal + digital log): outgoing and incoming shift leads review a single standardized dashboard—no free-form chat threads or personal emails. 2) Mandatory 5-section handover template: (a) Active P1/P2 line-impacting incidents with next action & ETA, (b) Active temporary workarounds/bypasses (e.g., standby print server active, disabled camera rule) with expiration time, (c) Open vendor/OEM escalations with ticket IDs and callback windows, (d) Upcoming scheduled changeovers/maintenance in the next 16 hours, and (e) Environmental/UPS/backup warnings. 3) Explicit named ownership transfer: incoming shift lead signs off in the ITSM tool accepting each open item so accountability is unambiguous. 4) Weekly manager audit: spot-check handover completeness, track 'dropped-at-handover' repeats as an ops KPI, and rotate knowledge-base updates for recurring issues.",
      good:
        "Strong protocols combine a tight verbal overlap with a single system-of-record template, explicitly highlight temporary shop-floor workarounds (which often cause silent follow-on outages), and require signed ownership handoff.",
      bad:
        "Weak protocols rely on casual Slack/email notes, skip temporary bypass tracking, or demand massive 45-minute meetings that crews abandon under real ticket pressure.",
    },
  },
  {
    id: "ops-mfg-17",
    role: "it_operations_manager",
    theme: "resource_allocation",
    format: "yes_no",
    context:
      "Finance suggests eliminating your on-site cold-spare cabinet (2 managed industrial switches, 6 ruggedized RF scanners, and 2 thermal label printers worth $22,000 total) and relying entirely on next-business-day vendor RMA replacements to save working capital.",
    prompt:
      "Should you push back and defend maintaining a minimal, pre-configured on-site cold-spare pool for critical shop-floor hardware?",
    feedback: {
      recommended:
        "Yes. In a 24/7 factory, waiting 18–72 hours (especially across a weekend or holiday) for a next-business-day RMA turns a 15-minute hardware swap into tens of thousands of dollars in lost line output.",
      good:
        "Framing the $22,000 spare pool as cheap downtime insurance—tied to actual line-stop cost per hour and vendor weekend shipping gaps—makes an indisputable business case to Finance.",
      bad:
        "Eliminating local spares optimizes minor inventory capital at the direct expense of severe single-point-of-failure downtime on nights and weekends.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Protects 24/7 production with 15–30 minute swap-out recovery, eliminates weekend courier bottlenecks, and preserves pre-staged golden configs ready to deploy.",
          bad:
            "Ties up a modest $22,000 in shelf stock and requires quarterly checks (firmware parity, battery maintenance) so spares never go stale.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Shows a tiny one-time reduction in working capital on paper.",
          bad:
            "Exposes every shift to multi-day line or dock halts whenever a single specialty switch, scanner, or industrial printer fails on Friday night.",
        },
      ],
    },
  },
  {
    id: "ops-mfg-18",
    role: "it_operations_manager",
    theme: "prioritization",
    format: "short_text",
    context:
      "An external OT penetration test reported four findings: (1) an unmonitored internet-facing vendor jump host running shared credentials, (2) identical local admin passwords across 40 shop-floor HMIs, (3) outdated BIOS versions on offline test rigs, and (4) missing banner text on internal switch SSH logins.",
    prompt:
      "In 1–2 sentences, state which two findings you would remediate first and why.",
    feedback: {
      recommended:
        "Remediate the unmonitored internet-facing vendor jump host first (highest external entry risk—enforce MFA, unique named accounts, and VPN/session logging or disable direct exposure), followed immediately by rotating/uniquing local admin passwords across the 40 HMIs (blocks trivial lateral spread across production).",
      good:
        "Effective prioritization tackles externally reachable entry points and credential-reuse multipliers before low-impact hygiene items like SSH login banners or offline BIOS versions.",
      bad:
        "Weak answers pick easy cosmetic fixes (banners) to inflate closed-ticket counts while leaving an unmonitored internet doorway open to the plant floor.",
    },
  },
  {
    id: "ops-mfg-19",
    role: "it_operations_manager",
    theme: "trade_off",
    format: "long_text",
    context:
      "Security mandates multi-factor authentication (MFA) on every system touching production data. However, assembly-line operators wear thick protective gloves, do not carry personal smartphones onto the floor due to cleanroom/ESD policy, and log into shared MES kiosks 25–30 times per shift for quick 10-second barcode confirmations.",
    prompt:
      "How would you balance strong identity security against shop-floor ergonomics and cycle time—and what exact authentication design would you propose?",
    feedback: {
      recommended:
        "Use risk-tiered, floor-friendly authentication instead of forcing phone-based push MFA at shared kiosks: (1) Pair existing proximity RFID employee badges with a fast 4–6 digit PIN (true two-factor: something you have + something you know) operable with gloves on ruggedized tap readers. (2) Apply strict least-privilege kiosk roles so operator badge-in only permits line-specific scan/confirm actions—never OS shells, admin menus, or internet access. (3) Reserve full hardware-key (FIDO2) or app-based phishing-resistant MFA for privileged engineers, OT administrators, remote vendor access, and ERP back-office logins. (4) Set smart idle timeouts tuned to task cadence (auto-lock sensitive edits quickly while avoiding 30 repetitive logins per hour) and document compensating kiosk hardening (BIOS lock, USB block, network allowlist) with Security for formal sign-off.",
      good:
        "Strong answers solve the real-world physical constraint (gloves, no phones, shared stations) with genuine two-factor badge+PIN and least-privilege scoping rather than forcing workarounds like sticky-note passwords.",
      bad:
        "Weak answers either rigidly mandate phone push prompts that halt assembly pace or abandon authentication altogether with a shared generic line password.",
    },
  },
  {
    id: "ops-mfg-20",
    role: "it_operations_manager",
    theme: "evaluation",
    format: "short_text",
    context:
      "Thirty days ago, you finished deploying a redundant fiber ring across the stamping hall and rolled out updated line-stop escalation runbooks to all three helpdesk shifts. Now the VP of Manufacturing asks whether the $85,000 investment actually paid off.",
    prompt:
      "In 1–2 sentences, list the concrete metrics and validation checks you would present to prove effectiveness.",
    feedback: {
      recommended:
        "Present before-and-after IT-attributed unplanned line-stop minutes, Mean Time to Detect/Restore (MTTD/MTTR) on stamping-hall network events, failover-test confirmation showing sub-second ring convergence without dropped PLC packets, and shift-handover audit compliance (plus any avoided overtime/scrap cost).",
      good:
        "Tying infrastructure investments to objective manufacturing outcomes—actual downtime minutes, verified failover resilience, and consistent shift execution—proves ROI in language operations executives trust.",
      bad:
        "Weak answers only report 'project finished on budget,' quote switch CPU metrics, or assume uptime improved because nobody complained in the last 30 days.",
    },
  },
];
