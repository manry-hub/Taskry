import type { QuizQuestion } from "@/types/quiz";

export const IT_OPERATIONS_MANAGER_PART1: QuizQuestion[] = [
  {
    id: "ops-p1-01",
    role: "it_operations_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "Your company enforces a strict Q4 change freeze ahead of peak billing week. On Wednesday at 10:00 AM, the security team reports an actively exploited remote code execution flaw (CVSS 9.8) affecting your internet-facing SSL VPN appliances. The vendor patch requires a 12-minute appliance reboot per HA pair.",
    prompt:
      "How should you handle the Change Advisory Board (CAB) process for this patch?",
    options: [
      {
        id: "a",
        label:
          "Convene an emergency CAB (eCAB) today to review rollback steps, test failover on the standby node first, and approve an off-peak rolling patch tonight.",
      },
      {
        id: "b",
        label:
          "Defer the patch until after the Q4 change freeze ends next Tuesday so billing operations face zero disruption risk.",
      },
      {
        id: "c",
        label:
          "Have a network engineer patch both active and standby VPN nodes immediately during business hours without documenting a change ticket.",
      },
    ],
    feedback: {
      recommended:
        "Convene an emergency CAB (eCAB) to validate failover and rollback readiness, then patch the HA pair sequentially during an off-peak window tonight with live monitoring.",
      good:
        "Balancing active threat urgency with disciplined emergency change governance protects the business from exploitation while preventing an avoidable self-inflicted outage.",
      bad:
        "Ignoring a CVSS 9.8 exploited flaw leaves the perimeter open to ransomware, whereas bypassing CAB entirely removes peer review, rollback verification, and auditability.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Emergency CAB + standby-first rolling patch",
          good:
            "Follows ISO/ITIL emergency change controls, minimizes downtime via HA failover, and keeps an auditable trail for compliance.",
          bad:
            "Delays full remediation by a few hours until the off-peak window, so temporary compensating controls (geo-fencing, enhanced WAF/SIEM alerts) are still needed.",
        },
        {
          optionId: "b",
          label: "Wait until the Q4 freeze ends",
          good:
            "Avoids any change-related disruption to peak billing traffic during the window.",
          bad:
            "Accepts unacceptable exposure to an actively exploited perimeter vulnerability that could halt billing far longer than a 12-minute failover.",
        },
        {
          optionId: "c",
          label: "Patch immediately with no ticket or review",
          good:
            "Reduces the exposure window on paper by a few hours.",
          bad:
            "Risks dropping all remote staff sessions mid-day, leaves no tested rollback plan, and creates an audit finding for unauthorized production change.",
        },
      ],
    },
  },
  {
    id: "ops-p1-02",
    role: "it_operations_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Every morning during the 08:00 shift handover, the outgoing night-shift operator logs a quick note: 'DNS timeouts spiked again at 03:15; flushed cache on DC-02 and alerts cleared.' This has happened nine times in the past month, and management has been treating it as a closed routine task.",
    prompt:
      "Should you open a formal Problem Management investigation and stop treating the nightly cache flush as a valid resolution?",
    feedback: {
      recommended:
        "Yes. Repeated incident workarounds mask a systemic defect (such as stale forwarder leases, memory leaks, or backup-window saturation) that will eventually cause an unrecoverable outage.",
      good:
        "Converting recurring incidents into a problem record assigns an owner to collect packet captures, correlate 03:15 cron/backup jobs, and deploy a permanent fix while keeping the known-error workaround documented.",
      bad:
        "Normalizing a nightly manual cache flush wastes operator attention, distorts incident trends, and leaves the business exposed when DC-01 is unavailable or the night operator is occupied.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Drives permanent root-cause elimination, lowers mean time between incidents, and turns tribal shift-handover notes into structured operational knowledge.",
          bad:
            "Requires short-term engineering hours to instrument logs and test fixes, which must be balanced against active P1/P2 queue work.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Only avoids immediate engineering effort while the symptom stays small enough for one manual restart to hide.",
          bad:
            "Guarantees recurrence, encourages alert fatigue on the night shift, and risks cascading authentication failures if both DNS servers degrade simultaneously.",
        },
      ],
    },
  },
  {
    id: "ops-p1-03",
    role: "it_operations_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your 1,100-endpoint corporate laptop fleet is split between 3-year and 5-year old hardware. Out-of-warranty repairs rose 42% this year, yet Finance refuses a lump-sum capital refresh budget for next fiscal year.",
    prompt:
      "In 1–2 sentences, outline the hardware lifecycle strategy you would propose to Finance to stabilize costs and reliability.",
    feedback: {
      recommended:
        "Transition to a rolling annual cohort refresh (replacing 20–25% of the fleet each year starting with the oldest, highest-ticket models) funded by OpEx leasing or Device-as-a-Service, backed by repair-cost-versus-replacement data.",
      good:
        "Effective proposals smooth capital spikes into predictable annual tranches, prioritize devices with the highest failure rates first, and tie the business case to measurable support-ticket and downtime savings.",
      bad:
        "Weak answers simply repeat the request for a lump-sum refresh, stretch every laptop indefinitely regardless of repair cost, or ignore warranty and OS security-support end-of-life dates.",
    },
  },
  {
    id: "ops-p1-04",
    role: "it_operations_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Your board-mandated targets for the core order-processing platform are an RTO of 2 hours and an RPO of 15 minutes. Last year's disaster recovery (DR) test only verified database backup restoration onto a lab server and skipped full application failover, DNS cutover, and payment-gateway allowlist checks.",
    prompt:
      "Design the key phases and validation criteria for this year's full DR failover drill so it genuinely proves your RTO and RPO targets.",
    feedback: {
      recommended:
        "1) Pre-drill baseline: verify replication lag meets the 15-minute RPO, confirm DR runbooks, contact trees, and rollback criteria, and notify business stakeholders. 2) Execute failover: declare simulated primary loss, promote the DR database, bring up application tiers, execute DNS/load-balancer cutover, and test external integrations (including payment-gateway allowlists and IAM/SSO). 3) Time-stamped validation: record exact recovery time against the 2-hour RTO and run business-owner smoke tests (create, pay, and query an order). 4) Failback & remediation: safely reverse traffic to primary, verify data consistency, and log time-bound action items for every bottleneck or gap discovered.",
      good:
        "Strong drill plans test end-to-end dependencies (network, DNS, IAM, third-party allowlists), involve real business users for acceptance testing, measure wall-clock RTO and data-loss RPO, and produce tracked remediation owners.",
      bad:
        "Weak plans stop at isolated database restores, skip failback testing, assume outdated runbooks will work under pressure, or omit third-party firewall and certificate dependencies.",
    },
  },
  {
    id: "ops-p1-05",
    role: "it_operations_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your primary regional telecom carrier delivered 99.62% availability over the past two quarters against a contracted 99.95% SLA. You have already collected two small service credits, but packet-loss brownouts continue hurting VoIP calls and branch ERP sessions. Eight months remain on the contract.",
    prompt: "What is the best next decision to protect operations?",
    options: [
      {
        id: "a",
        label:
          "Issue a formal written notice of chronic SLA breach with a 30-day cure plan, while simultaneously onboarding a diverse secondary ISP at critical branches for automatic failover.",
      },
      {
        id: "b",
        label:
          "Continue collecting monthly SLA service credits until the contract ends in eight months, then evaluate alternatives during renewal.",
      },
      {
        id: "c",
        label:
          "Terminate the contract unilaterally today and cut all branches over to a single new carrier over the weekend.",
      },
    ],
    feedback: {
      recommended:
        "Serve formal SLA breach notice with measurable remediation milestones while deploying a diverse secondary circuit at top-priority branches to eliminate the single point of failure.",
      good:
        "Combining contractual accountability with technical redundancy protects immediate business productivity and builds leverage for either termination-for-cause or competitive renewal.",
      bad:
        "Service credits never compensate for lost staff productivity or unhappy customers, and an abrupt single-carrier cutover trades one vendor risk for an unvetted migration outage.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Formal breach notice + secondary ISP failover",
          good:
            "Preserves legal rights under the master services agreement while immediately eliminating single-carrier downtime risk at critical sites.",
          bad:
            "Carries temporary dual-circuit OpEx, which should be targeted at revenue-generating or high-headcount branches first.",
        },
        {
          optionId: "b",
          label: "Keep taking credits until renewal",
          good:
            "Requires minimal administrative effort and avoids short-term circuit installation costs.",
          bad:
            "Accepts eight more months of degraded VoIP/ERP reliability where credits represent a fraction of real operational losses.",
        },
        {
          optionId: "c",
          label: "Immediate unilateral termination and weekend cutover",
          good:
            "Signals zero tolerance for underperformance.",
          bad:
            "Risks early-termination penalties without legal cure documentation and exposes all branches to a rushed, high-risk network migration.",
        },
      ],
    },
  },
  {
    id: "ops-p1-06",
    role: "it_operations_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "After-hours page volume jumped 60% in three months because a product team started deploying unmonitored microservices directly into your ops-supported cluster. Two senior engineers on your four-person team have quietly asked to opt out of the on-call rotation due to sleep disruption.",
    prompt:
      "Should you enforce a formal operational readiness gate (blocking unsupported handoffs) and rebalance on-call load before asking your team to absorb more shifts?",
    feedback: {
      recommended:
        "Yes. Protect team sustainability by instituting intake/readiness criteria (runbooks, tuned alerts, dashboards, and shared dev on-call) rather than asking four engineers to subsidize unreviewed releases.",
      good:
        "Visible manager backing restores trust, prevents imminent attrition of irreplaceable senior engineers, and addresses the upstream source of alert fatigue.",
      bad:
        "Letting the volume grow unchecked guarantees burnout, resignations, slower incident response, and higher outage severity across the entire organization.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Establishes clear ownership boundaries between development and operations, reduces noisy pages, and preserves institutional knowledge.",
          bad:
            "May create short-term friction with product leadership, so frame the readiness gate around customer reliability and published lead times.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Avoids a tough cross-team negotiation with engineering leadership in the short run.",
          bad:
            "Signals to your team that unsustainable workload is acceptable and virtually guarantees higher turnover and missed SLAs.",
        },
      ],
    },
  },
  {
    id: "ops-p1-07",
    role: "it_operations_manager",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "You have $95,000 remaining in your annual IT Ops budget. Two urgent proposals are competing for it: $90,000 to replace aging UPS batteries in your main server room (rated at 78% remaining health with no recent load test) and $85,000 to upgrade your SIEM license tier for better log retention.",
    prompt:
      "In 1–2 sentences, state how you would allocate or phase this funding and justify your choice.",
    feedback: {
      recommended:
        "Fund the UPS battery replacement immediately to eliminate catastrophic physical-availability risk after running a load test to confirm scope, and request a phased SIEM add-on or temporary low-cost cold-storage log archival (e.g., object storage) until next year's budget cycle.",
      good:
        "Strong answers prioritize single-point-of-failure physical outages that can drop the entire business while finding a compliant, lower-cost interim path for log retention.",
      bad:
        "Weak answers pick solely on personal preference without comparing outage blast radius, or delay failing UPS hardware in a server room with zero graceful-shutdown margin.",
    },
  },
  {
    id: "ops-p1-08",
    role: "it_operations_manager",
    theme: "prioritization",
    format: "long_text",
    context:
      "It is Monday at 08:30 AM and four issues hit your desk simultaneously: (1) Warehouse barcode scanners cannot reach the ERP inventory module, halting 120 outgoing shipments per hour; (2) The CFO's home VPN token expired before a 10:00 AM board call; (3) External auditors need 18 user-access screenshots by Wednesday at 17:00 for SOC 2; (4) Three non-critical HR printers are offline after a firmware push.",
    prompt:
      "Rank all four items in execution order, assign who should handle each one in parallel, and explain your prioritization rationale.",
    feedback: {
      recommended:
        "1) P1 — Warehouse scanner/ERP outage: immediate revenue and fulfillment impact; assign senior network/ERP ops lead immediately with 30-minute stakeholder updates. 2) Fast-track VIP — CFO VPN token: 5-minute reset with a hard 10:00 AM deadline; delegate simultaneously to a Tier 1/IAM analyst so it never stalls P1 engineers. 3) Scheduled compliance — SOC 2 evidence package: due Wednesday; assign an IT Ops coordinator/analyst to gather screenshots starting late Monday afternoon so audit sign-off isn't jeopardized. 4) P3 — HR printers: low operational impact; log as normal queue ticket and roll back firmware only after P1 recovery or by an idle desktop tech.",
      good:
        "Effective prioritization separates business blast radius from loud voices, uses parallel delegation across skill tiers, and protects hard external compliance deadlines.",
      bad:
        "Poor answers pull senior ERP engineers onto a VPN reset, ignore the Wednesday audit deadline until it becomes a crisis, or treat printer outages equally with halted shipments.",
    },
  },
  {
    id: "ops-p1-09",
    role: "it_operations_manager",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Your dual-core data center switches require a major OS upgrade to support new VLAN segmentation. Vendor documentation says you can perform either a rolling hitless upgrade (6 hours on a weeknight, moderate risk of brief state-sync mismatch between mismatched OS versions) or a full dual-node cutover (45 minutes of hard downtime on Sunday at 02:00 AM, cleanest recovery).",
    prompt: "Which maintenance approach represents the better operational trade-off?",
    options: [
      {
        id: "a",
        label:
          "Schedule the 45-minute Sunday 02:00 AM full cutover if business stakeholders confirm low weekend demand, with pre-staged configs and a tested rollback.",
      },
      {
        id: "b",
        label:
          "Always choose the rolling weeknight upgrade so you never have to communicate scheduled downtime to the business.",
      },
      {
        id: "c",
        label:
          "Run the full dual-node cutover on a weekday evening right after closing to finish sooner.",
      },
    ],
    feedback: {
      recommended:
        "Take the 45-minute Sunday 02:00 AM maintenance window (with stakeholder sign-off and tested rollback) when a clean, deterministic state outweighs the unpredictability of a 6-hour mixed-version rolling upgrade.",
      good:
        "Transparently comparing bounded, predictable downtime against hidden split-brain or version-mismatch risk reflects mature operational judgment.",
      bad:
        "Avoiding downtime announcements at all costs can trigger a longer unscheduled outage if mismatched core switch firmware desynchronizes live traffic.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Sunday 02:00 AM deterministic cutover",
          good:
            "Minimizes total exposure window, eliminates mixed-version protocol bugs, and gives the team ample recovery buffer before Monday morning.",
          bad:
            "Requires scheduled weekend staffing and explicit sign-off from any 24/7 systems or overnight batch jobs.",
        },
        {
          optionId: "b",
          label: "Rolling weeknight upgrade to avoid notices",
          good:
            "Preserves theoretical zero-downtime optics if both switches negotiate state cleanly.",
          bad:
            "Hides a multi-hour window where version skew can cause intermittent drops or a hard outage when business teams aren't prepared.",
        },
        {
          optionId: "c",
          label: "Weekday evening full cutover",
          good:
            "Avoids weekend on-call overtime.",
          bad:
            "Leaves little buffer if rollback fails before morning shift start and risks interrupting international users or evening billing jobs.",
        },
      ],
    },
  },
  {
    id: "ops-p1-10",
    role: "it_operations_manager",
    theme: "evaluation",
    format: "yes_no",
    context:
      "Your outsourced managed service provider (MSP) proudly presents a green monthly dashboard showing 99.2% SLA compliance and an average ticket closure time of 4.1 hours. Yet internal employee survey scores for IT support dropped 18 points this quarter, and department heads complain of unresolved repeat issues.",
    prompt:
      "Should you audit raw ticket logs, reopen rates, and customer-side metrics rather than accepting the MSP's green SLA summary at face value?",
    feedback: {
      recommended:
        "Yes. Green vendor dashboards frequently suffer from 'watermelon SLA' syndrome—green on the outside, red inside—driven by clock-pausing, premature auto-closures, or averaging easy password resets with stalled critical tickets.",
      good:
        "Sampling raw tickets and tracking reopen rate, first-contact resolution, aged backlog, and P1/P2 p95 resolution reveals the true user experience and guides contract governance.",
      bad:
        "Relying solely on self-reported vendor averages hides systemic service degradation and erodes internal confidence in IT leadership.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Uncovers gaming behaviors (e.g., pausing SLA clocks via 'awaiting user' statuses) and replaces vanity averages with user-outcome metrics.",
          bad:
            "Takes analyst time each quarter to sample raw ticket transcripts, so automate periodic exports directly from the ITSM tool.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Saves time on vendor governance meetings while assuming contract terms align with reality.",
          bad:
            "Guarantees widening disconnect between IT reports and executive perception until contract renewal fails.",
        },
      ],
    },
  },
  {
    id: "ops-p1-11",
    role: "it_operations_manager",
    theme: "situational",
    format: "short_text",
    context:
      "An internal payment gateway outage has been active for 25 minutes. Engineers have narrowed the cause to an expired TLS certificate on a load balancer, but issuance and verification will take another 20 minutes. Sales and Customer Support channels are flooding IT Slack with speculation.",
    prompt:
      "In 1–2 sentences, write the status update you would send to stakeholders right now, including what you intentionally include or leave out.",
    feedback: {
      recommended:
        "State confirmed impact, current status, and next update time without blame or speculation: 'Confirmed: card payments are currently failing due to a certificate issue on our payment gateway. Engineers are deploying a replacement certificate with an estimated verification window of 20 minutes; next update at [exact timestamp].'",
      good:
        "Clear, factual outage communications give business teams actionable ETAs, set a firm next-update cadence, and reduce distracting pings to engineers actively fixing the issue.",
      bad:
        "Vague updates ('we are looking into it'), internal blame ('someone forgot to renew'), or unconfirmed guesses erode trust and amplify rumors.",
    },
  },
  {
    id: "ops-p1-12",
    role: "it_operations_manager",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Over the last two quarters, Tier 1 service desk escalated 41% of incoming incidents to Tier 2 and Tier 3 engineers—double the industry benchmark. Reviewing a sample of 30 escalated tickets shows outdated runbooks, missing diagnostic checklists, and no permission for Tier 1 to restart three commonly hung internal services.",
    prompt:
      "Outline a structured plan to reduce unnecessary escalations and improve runbook quality without weakening production security.",
    feedback: {
      recommended:
        "1) Baseline & Pareto analysis: tag top 10 escalation categories by volume so efforts target the biggest drivers first. 2) Shift-left runbooks: pair Tier 2 owners with Tier 1 leads to rewrite stale runbooks using verified symptoms, exact diagnostic commands, and clear escalation criteria (stop transferring blank tickets). 3) Safe least-privilege automation: instead of granting broad server access, expose scoped self-service restart actions (e.g., Rundeck/Ansible/chatops button) with logging and guardrails. 4) Closed-loop review: require a runbook check on every closed P2/P3 incident and track escalation rate, reopen rate, and Tier 1 resolution time monthly.",
      good:
        "Targeting top escalation causes with verified runbooks and tightly scoped automation cuts Tier 2/3 interruptions while preserving least-privilege security.",
      bad:
        "Giving Tier 1 unrestricted admin credentials, rewriting every runbook at once without prioritizing volume, or simply forbidding escalations creates bigger outages and hidden ticket queues.",
    },
  },
  {
    id: "ops-p1-13",
    role: "it_operations_manager",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your on-premises virtualization cluster averages 48% CPU and 55% RAM most months, but surges to 94% utilization during a 10-day annual tax-filing peak. Infrastructure is requesting $420,000 for permanent additional blade servers that would sit mostly idle for 355 days a year.",
    prompt: "Which capacity planning strategy best optimizes cost and resilience?",
    options: [
      {
        id: "a",
        label:
          "Keep steady-state workloads on-prem with N+1 headroom and build automated hybrid cloud burst capacity (or temporary elastic scaling) specifically for the 10-day seasonal peak.",
      },
      {
        id: "b",
        label:
          "Approve the full $420,000 on-prem blade purchase sized for the 10-day peak plus 30% growth buffer.",
      },
      {
        id: "c",
        label:
          "Leave current capacity unchanged and ask staff to work staggered night shifts during the 10-day peak to spread out load.",
      },
    ],
    feedback: {
      recommended:
        "Combine steady-state on-premises capacity (with N+1 failover safety) with pre-tested cloud burst capacity for the predictable 10-day annual spike.",
      good:
        "Matching fixed infrastructure to baseline load and elastic infrastructure to seasonal peaks prevents huge stranded capital costs while still protecting peak SLA targets.",
      bad:
        "Buying hardware solely for 3% of the calendar year locks up budget needed for resilience, while shifting peak work onto staff night shifts masks a solvable capacity problem.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Steady-state on-prem + cloud burst",
          good:
            "Avoids paying 365 days for 10 days of hardware and adds a natural testing ground for cloud DR portability.",
          bad:
            "Requires upfront network latency, licensing, and data-egress validation well ahead of tax season.",
        },
        {
          optionId: "b",
          label: "Buy $420k permanent peak hardware",
          good:
            "Simplifies operations by keeping everything in one familiar on-prem environment.",
          bad:
            "Leaves expensive servers mostly idle for 11.5 months a year, hurting total cost of ownership and power/cooling efficiency.",
        },
        {
          optionId: "c",
          label: "No capacity change; stagger staff shifts",
          good:
            "Costs zero hardware budget.",
          bad:
            "Creates severe operational friction, fails to protect customer-facing traffic spikes, and risks crash outages at 94% saturation.",
        },
      ],
    },
  },
  {
    id: "ops-p1-14",
    role: "it_operations_manager",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "During a P1 database outage last week, an on-call engineer used a shared root break-glass credential to restore replication. One week later, you discover the password has not been rotated and nobody reviewed the session audit log because there is no automated post-use workflow.",
    prompt:
      "Should you immediately rotate the credential and require automated time-bound checkout, rotation, and post-incident review before break-glass access is considered compliant?",
    feedback: {
      recommended:
        "Yes. Unrotated shared break-glass credentials turn an emergency lifeline into a permanent, untraceable privilege-escalation vulnerability.",
      good:
        "Rotating immediately closes the active exposure, while just-in-time (JIT) checkout, individual attribution, auto-rotation, and mandatory review keep emergency access both fast and auditable.",
      bad:
        "Leaving stale shared root passwords unrotated violates SOC 2 / ISO 27001 access controls and eliminates forensic attribution if misuse occurs.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Ensures emergency responders still get rapid access when needed while guaranteeing accountability and automatic credential hygiene afterward.",
          bad:
            "Requires a small PAM/vault workflow setup and periodic test drills so automation itself never locks out responders during a real outage.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Avoids updating vault policies immediately.",
          bad:
            "Leaves permanent elevated access open to leaked credentials, insider misuse, and guaranteed audit failures.",
        },
      ],
    },
  },
  {
    id: "ops-p1-15",
    role: "it_operations_manager",
    theme: "decision_making",
    format: "short_text",
    context:
      "A critical zero-day vulnerability affects the web frontend of your legacy ERP server. The vendor estimates an official patch will take 14 days to certify, and installing an unofficial workaround breaks warranty support.",
    prompt:
      "In 1–2 sentences, describe the interim risk-mitigation plan you would execute while waiting for the certified patch.",
    feedback: {
      recommended:
        "Deploy layered compensating controls immediately—restrict inbound network access to VPN/allowlisted IPs, apply targeted WAF virtual patching rules, tighten EDR/SIEM alerting for exploit indicators—document the temporary risk exception with Security, and pre-schedule the certified patch deployment as soon as it passes staging validation.",
      good:
        "Strong responses sharply reduce exploitability without breaking vendor warranty or ERP stability, formalize time-bound risk acceptance, and keep monitoring elevated until the patch lands.",
      bad:
        "Weak answers either do nothing for 14 days or blindly apply uncertified fixes to a production ERP system with no rollback plan.",
    },
  },
  {
    id: "ops-p1-16",
    role: "it_operations_manager",
    theme: "leadership",
    format: "long_text",
    context:
      "A Friday 18:00 storage firmware update failed to roll back cleanly, causing a 3-hour outage for customer support and billing. Two engineers are blaming each other in Slack, the VP of Sales is demanding 'heads to roll,' and morale on the ops team is shaken.",
    prompt:
      "Describe how you would lead the team and executive stakeholders over the next 72 hours to restore accountability and trust.",
    feedback: {
      recommended:
        "First, stop public blaming immediately and take executive accountability as the ops manager—shield the team while giving the VP of Sales a direct, factual briefing on impact, current stability, and when the remediation report will arrive. Second, run a structured blameless post-incident review (PIR) within 48 hours focused on system causes (why Friday evening, why rollback wasn't verified, what pre-flight check was missing) rather than firing individuals. Third, publish 3–5 concrete preventive actions with owners and due dates (e.g., banned Friday firmware windows, vendor lab rollback test, pre-change backup checkpoint). Fourth, hold brief 1:1 check-ins with the involved engineers to rebuild psychological safety so future issues surface early instead of being hidden.",
      good:
        "Strong leaders combine firm accountability to executives with psychological safety internally, converting an embarrassing outage into durable systemic safeguards.",
      bad:
        "Scapegoating an engineer appeases anger briefly but destroys transparency, encourages staff to conceal mistakes, and leaves the exact procedural flaw ready to cause the next outage.",
    },
  },
  {
    id: "ops-p1-17",
    role: "it_operations_manager",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "You received headcount approval for exactly one new FTE. Both your Service Desk (password/hardware/access queue averaging 22-hour first response) and your Network Operations Center (NOC) monitoring team (missing subtle capacity alerts overnight) are requesting the role.",
    prompt:
      "Which allocation criteria should drive your hiring decision?",
    options: [
      {
        id: "a",
        label:
          "Compare measurable business impact—lost employee hours, P1 outage prevention, and automation potential—and hire where manual work cannot be scripted away first.",
      },
      {
        id: "b",
        label:
          "Give the headcount to the Service Desk automatically because end-user tickets are more visible to executives.",
      },
      {
        id: "c",
        label:
          "Split the FTE into two part-time contractors working 20 hours each so neither team feels ignored.",
      },
    ],
    feedback: {
      recommended:
        "Evaluate both requests using objective business-impact data (downtime risk vs productivity loss) and identify which queue can be reduced via automation first before assigning the FTE.",
      good:
        "Pairing Service Desk automation (self-service password reset, automated onboarding) with strategic hiring maximizes ROI and prevents adding headcount to a broken process.",
      bad:
        "Hiring purely by executive noise neglects silent P1 risks, while splitting one specialized FTE into two half-time contractors dilutes ownership and increases training overhead.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Impact + automation-first comparison",
          good:
            "Ensures the scarce FTE solves the highest-risk constraint while automating repetitive tickets separately.",
          bad:
            "Requires clear baseline metrics from both teams, which may take a week to compile honestly.",
        },
        {
          optionId: "b",
          label: "Auto-assign to Service Desk for visibility",
          good:
            "May improve short-term user satisfaction scores.",
          bad:
            "Ignores hidden infrastructure outage exposure and throws human labor at tickets that may be prime candidates for self-service.",
        },
        {
          optionId: "c",
          label: "Split into two half-time contractors",
          good:
            "Offers surface-level fairness between two managers.",
          bad:
            "Doubles onboarding burden, fragments shift handovers, and leaves neither team with full-time ownership.",
        },
      ],
    },
  },
  {
    id: "ops-p1-18",
    role: "it_operations_manager",
    theme: "prioritization",
    format: "yes_no",
    context:
      "The quarterly Identity and Access Management (IAM) recertification window for privileged production accounts closes in five business days. At the same time, two department leads ask your team to swap their aging monitors and docks this week even though their current gear works fine.",
    prompt:
      "Should you prioritize completing the privileged IAM access review ahead of the non-critical peripheral swaps?",
    feedback: {
      recommended:
        "Yes. Privileged access recertification directly reduces security breach exposure and enforces a hard compliance deadline, whereas functional monitor swaps are discretionary low-risk requests.",
      good:
        "Protecting compliance deadlines and privileged-access hygiene keeps the organization audit-ready while communicating a realistic next-week date for the hardware swaps.",
      bad:
        "Deferring IAM reviews risks dormant admin credentials remaining active and triggers avoidable audit exceptions simply to appease routine requests.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Eliminates orphaned elevated accounts on schedule and sets clear priority expectations across departments.",
          bad:
            "Requires polite, prompt communication to the requesting managers so they know their swaps are scheduled rather than ignored.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Delivers quick visible perks to two managers this week.",
          bad:
            "Compromises least-privilege governance and risks missing a formal quarterly security control window.",
        },
      ],
    },
  },
  {
    id: "ops-p1-19",
    role: "it_operations_manager",
    theme: "trade_off",
    format: "short_text",
    context:
      "Leadership wants a total six-week IT change freeze during the peak holiday sales season. Engineering argues that blocking every routine change will stall bug fixes, certificate renewals, and customer onboarding tasks.",
    prompt:
      "In 1–2 sentences, propose a balanced change-freeze policy that protects peak revenue without paralyzing safe routine operations.",
    feedback: {
      recommended:
        "Implement a tiered freeze: block high-risk, architectural, and non-essential feature changes on revenue-critical paths, while still allowing pre-approved low-risk standard changes (e.g., certificate renewals, customer onboarding) and vetted emergency security fixes via eCAB.",
      good:
        "Tiered freezes focus scrutiny where outage risk actually lives and prevent a dangerous backlog of pent-up changes the morning the freeze lifts.",
      bad:
        "An absolute freeze forces people to hide urgent workarounds off-ticket, while eliminating the freeze altogether exposes peak sales to avoidable deployment regressions.",
    },
  },
  {
    id: "ops-p1-20",
    role: "it_operations_manager",
    theme: "evaluation",
    format: "long_text",
    context:
      "In your latest DR tabletop exercise, the team took 3 hours and 40 minutes to simulate restoring the billing platform—missing the 2-hour RTO by 100 minutes. Post-exercise notes show three bottlenecks: 45 minutes spent locating current vendor support PINs, 35 minutes debating who could authorize DNS cutover, and 40 minutes deciphering outdated Terraform state commands in the wiki.",
    prompt:
      "How would you evaluate the exercise results, restructure your runbooks and authority matrix, and verify readiness on the next test?",
    feedback: {
      recommended:
        "Treat the missed RTO as a high-value discovery rather than a failure. First, score every phase against its target time budget and log the three bottlenecks with named owners and deadlines. Second, remediate each gap: (a) store vendor PINs and escalation numbers in an offline-accessible vault copy mirrored outside the primary cloud; (b) publish a pre-approved RACI/authority matrix explicitly naming who (plus backup delegate) can declare DR and flip DNS without executive committee delays; (c) rewrite the Terraform recovery runbook using tested, copy-paste-ready commands verified on a clean runner. Third, schedule a focused follow-up validation drill within 60 days—timing those exact three handoffs—to confirm total simulated recovery drops comfortably under 2 hours (target ~90 minutes for buffer).",
      good:
        "Strong evaluations tie specific minute-by-minute delays to structural fixes (offline credential access, delegated decision authority, tested runbooks) and prove improvement with a timed re-test.",
      bad:
        "Weak evaluations shrug off missed RTOs as 'just a tabletop,' rewrite prose without removing ambiguity, or fail to schedule a verification re-test.",
    },
  },
  {
    id: "ops-p1-21",
    role: "it_operations_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "Forty-eight hours before an external ISO 27001 surveillance audit sign-off, an automated query reveals 14 VPN accounts belonging to contractors whose statements of work ended 4–9 months ago. Three of those accounts logged brief connections last quarter.",
    prompt: "What is the most responsible immediate action?",
    options: [
      {
        id: "a",
        label:
          "Disable all 14 accounts immediately, pull authentication and access logs to check for unauthorized activity, disclose the finding transparently with a remediation plan, and fix the offboarding trigger.",
      },
      {
        id: "b",
        label:
          "Disable the accounts silently and omit the discovery from the audit package unless the external auditor specifically asks about contractors.",
      },
      {
        id: "c",
        label:
          "Wait until after the auditor signs off on Friday, then disable the accounts next Monday so you do not disrupt the audit timeline.",
      },
    ],
    feedback: {
      recommended:
        "Disable all 14 accounts immediately, investigate the post-termination VPN logins with Security, transparently document the remediation and root-cause fix (HR/procurement offboarding automation) for the auditor.",
      good:
        "Containing potential unauthorized access first and demonstrating honest corrective action preserves both security integrity and long-term auditor trust.",
      bad:
        "Concealing known control failures violates audit ethics and creates severe legal/certification risk, especially when three terminated contractor accounts actually authenticated.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Disable, investigate, disclose, and fix trigger",
          good:
            "Stops ongoing exposure immediately, checks whether data was accessed, and shows mature ISO 27001 corrective-action culture.",
          bad:
            "May result in a minor nonconformity notice, which is far better than losing certification over concealment or an uninvestigated breach.",
        },
        {
          optionId: "b",
          label: "Disable silently and hide from auditor",
          good:
            "Reduces immediate risk only partially without addressing why logins occurred.",
          bad:
            "Constitutes deliberate withholding of known audit evidence and ignores potential unauthorized data exfiltration.",
        },
        {
          optionId: "c",
          label: "Wait until after Friday sign-off",
          good:
            "Keeps the short-term audit calendar calm.",
          bad:
            "Leaves unauthorized external access active for two more days strictly for paperwork optics.",
        },
      ],
    },
  },
  {
    id: "ops-p1-22",
    role: "it_operations_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Service desk leads propose enabling an automated rule that marks any open ticket 'Resolved' after 48 hours without an employee reply. They point out it will cut average Mean Time to Resolve (MTTR) by 27% on next month's executive scorecard.",
    prompt:
      "Should you approve this auto-close rule solely to hit the MTTR target?",
    feedback: {
      recommended:
        "No. Auto-closing unresolved tickets after 48 hours of silence artificially inflates KPIs while frustrating users who are traveling, busy, or waiting on slow follow-ups—and shifts real issues into duplicate reopened tickets.",
      good:
        "If an auto-close workflow is used at all, it must be clearly labeled 'Closed—No Response' separately from true resolutions, require multiple reminders across a reasonable window (e.g., 5–7 business days), and exclude high-severity incidents.",
      bad:
        "Optimizing the metric instead of the underlying resolution speed hides real backlog growth and destroys employee confidence in IT support.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Makes the executive MTTR chart look cleaner immediately with zero extra effort.",
          bad:
            "Creates Goodhart's Law distortion, drives duplicate tickets, and guarantees frustrated end users when real problems disappear from the queue.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Preserves honest operational telemetry and ensures auto-closed tickets are tracked separately from genuine resolutions.",
          bad:
            "Leaves visible backlog older on paper until actual resolution velocity and follow-up cadence improve.",
        },
      ],
    },
  },
  {
    id: "ops-p1-23",
    role: "it_operations_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Following two regional acquisitions, your company now operates three separate monitoring stacks and two disconnected ticketing tools. Alerts frequently fail to correlate across sites, and annual renewal costs total $290,000.",
    prompt:
      "In 1–2 sentences, outline how you would sequence consolidation to minimize disruption and avoid overlapping renewal penalties.",
    feedback: {
      recommended:
        "Map each tool's contract renewal dates and must-have integrations first, select a single target platform via weighted pilot, then migrate one regional office at a time (starting with the nearest renewal and running dual-ingestion briefly) so alert routing and SLAs stay intact before decommissioning legacy tools.",
      good:
        "Strong consolidation plans anchor migration waves to contract renewal dates, standardize alert/CMDB taxonomy first, and verify parity before turning off legacy monitoring.",
      bad:
        "Weak answers attempt a risky big-bang cutover across all offices simultaneously or renew overlapping contracts without a concrete exit milestone.",
    },
  },
  {
    id: "ops-p1-24",
    role: "it_operations_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A facilities electrician needs to replace a circuit breaker feeding Power Distribution Unit (PDU) A in your server room. Eight of ten racks have dual A+B power supplies, but two legacy racks holding an internal reporting database and archive NAS are single-corded to PDU A only.",
    prompt:
      "Lay out your risk-mitigation and execution plan before allowing the electrical maintenance window to proceed.",
    feedback: {
      recommended:
        "1) Verify true A+B redundancy on the eight dual-corded racks beforehand (confirm load won't trip PDU B when carrying 100% of both feeds, and confirm PSUs are healthy). 2) Plan clean graceful shutdowns for the two single-corded legacy racks (stop database writes, flush buffers, verify recent backups/snapshots, alert reporting/archive stakeholders of scheduled downtime). 3) Optional temporary transfer: if an approved metered transfer switch (ATS) or safe bypass isn't feasible, do NOT hot-swap live ungrounded cords without facilities sign-off. 4) Execute the breaker swap during a low-usage window with both facilities and IT ops on-site, bring up legacy racks in dependency order, validate filesystem/DB integrity, and log a follow-up task to add ATS or retire the single-corded hardware.",
      good:
        "Thorough plans check B-side load capacity before pulling A-side power, gracefully shut down single-corded systems with verified backups, and use the event to plan permanent redundancy remediation.",
      bad:
        "Unsafe plans assume 'dual-corded' racks always hold full load on one feed without checking amperage, leave single-corded databases to hard-power-off, or skip backup verification beforehand.",
    },
  },
  {
    id: "ops-p1-25",
    role: "it_operations_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "A RAID controller on your primary virtualization storage host is throwing predictive failure warnings. The server OEM claims your warranty lapsed due to an administrative invoice delay, even though Accounts Payable confirms payment was sent 45 days ago. Estimated time to complete RAID failure cannot be predicted.",
    prompt: "How should you resolve the competing technical risk and vendor dispute?",
    options: [
      {
        id: "a",
        label:
          "Source a compatible replacement controller immediately (expedited purchase or certified cold spare) and verify fresh off-host backups, while pursuing warranty reimbursement with AP and the OEM in parallel.",
      },
      {
        id: "b",
        label:
          "Hold off on replacing the controller until the OEM finishes investigating the invoice dispute so you do not pay twice.",
      },
      {
        id: "c",
        label:
          "Disable predictive SMART/RAID warning emails temporarily so the team stops seeing false-positive noise during the dispute.",
      },
    ],
    feedback: {
      recommended:
        "Decouple production resilience from billing disputes: immediately procure/stage a replacement controller and confirm off-host backups, then escalate the payment proof with OEM account management for credit or reimbursement.",
      good:
        "Paying a modest expedited hardware cost protects business continuity worth orders of magnitude more than the disputed invoice.",
      bad:
        "Letting a dying storage controller wait on an accounting dispute risks catastrophic array loss, and muting predictive alerts removes your only early warning.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Replace/back up now, dispute invoice in parallel",
          good:
            "Protects live virtualization workloads immediately while preserving documentation to recover the cost from the OEM.",
          bad:
            "Temporarily ties up discretionary purchase funds until the warranty credit clears.",
        },
        {
          optionId: "b",
          label: "Wait for OEM billing investigation",
          good:
            "Avoids temporary out-of-pocket expense if the controller happens to survive the wait.",
          bad:
            "Gambles all VMs on that host against an unpredictable hardware failure purely to avoid a recoverable invoice dispute.",
        },
        {
          optionId: "c",
          label: "Mute predictive failure alerts",
          good:
            "Reduces inbox noise temporarily.",
          bad:
            "Blinds operations to escalating disk errors and turns a manageable planned swap into an unexpected outage.",
        },
      ],
    },
  },
  {
    id: "ops-p1-26",
    role: "it_operations_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "Currently, your team only conducts formal post-incident reviews (PIRs) for Severity 1 full outages. Over the last six months, you had just one Sev 1, but 14 Severity 2 incidents (each degrading core business apps for 30–90 minutes) received no structured review.",
    prompt:
      "Should you expand lightweight, blameless PIRs to cover recurring or high-impact Severity 2 incidents as well?",
    feedback: {
      recommended:
        "Yes. Severity 2 degradations are often near-miss Sev 1 outages; lightweight, time-boxed PIRs catch systemic patterns early without bogging engineers down in heavyweight bureaucracy.",
      good:
        "Right-sizing the template (e.g., 30-minute review, timeline, root cause, 1–2 tracked action items) builds a learning culture across the team and meaningfully cuts future Sev 1 risk.",
      bad:
        "Reviewing only total outages blinds leadership to recurring friction that steadily erodes reliability and customer trust.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Surfaces near-miss trends early, reinforces blameless engineering habits, and turns frequent 45-minute degradations into concrete preventive fixes.",
          bad:
            "Can cause meeting fatigue if run with a bloated Sev 1 template—keep Sev 2 PIRs crisp, async-friendly, and capped at 30 minutes.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Saves meeting hours immediately after moderate incidents.",
          bad:
            "Leaves recurring degradation patterns unexamined until one escalates into a major customer-facing outage.",
        },
      ],
    },
  },
];
