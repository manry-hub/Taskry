import type { QuizQuestion } from "@/types/quiz";

export const DEVOPS_ENGINEER_MFG: QuizQuestion[] = [
  {
    id: "do-mfg-01",
    role: "devops_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "During the afternoon shift on a high-volume automotive stamping line, a Kubernetes rolling update for the line-side work-instruction service stalls because two old pods are stuck draining active operator tablet connections. Press cycle times cannot pause, and the new image contains a required torque-spec fix.",
    prompt: "What is your immediate action on the active shift deployment?",
    options: [
      { id: "a", label: "Force-delete the terminating pods so the rollout finishes and picks up the new torque spec right away." },
      { id: "b", label: "Freeze the rollout, verify whether the stuck tablets can fall back to cached instructions, and coordinate a controlled drain during the next scheduled break." },
      { id: "c", label: "Scale the deployment to zero for 60 seconds to clear all WebSocket sessions cleanly and restart on the new version." },
    ],
    feedback: {
      recommended: "Freeze the rollout, confirm tablet fallback behavior and current safety risk with the shift lead, then drain cleanly during the next scheduled pause.",
      good: "Checking physical-line impact before interrupting live operator sessions prevents unplanned downtime while still managing the defect timeline transparently.",
      bad: "Force-killing or zero-scaling active floor services can blank operator screens mid-cycle, creating scrap, safety hazards, and costly line stops.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Force-delete terminating pods",
          good: "Unblocks the Kubernetes rollout and activates the updated torque specification quickly.",
          bad: "Abruptly drops in-flight tablet sessions during active press cycles, risking stalled operator confirmations and emergency line stops.",
        },
        {
          optionId: "b",
          label: "Freeze rollout and drain at scheduled break",
          good: "Protects active production continuity while aligning the cutover with the shift supervisor and offline cache state.",
          bad: "Delivers the torque-spec fix slightly later, so you must verify interim manual checks or visual aids until the break.",
        },
        {
          optionId: "c",
          label: "Scale to zero for 60 seconds",
          good: "Guarantees no mixed-version state between old and new WebSocket handlers.",
          bad: "Intentionally creates a plant-floor outage across every station on the line, guaranteeing lost throughput and operator confusion.",
        },
      ],
    },
  },
  {
    id: "do-mfg-02",
    role: "devops_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Forty-two factory edge gateways connecting PLC data collectors to the central broker share an mTLS root-issued leaf certificate expiring in 18 hours. The automated cert-manager daemon failed to renew them because an OT firewall rule blocked ACME renewal traffic three weeks ago.",
    prompt: "Should you push a single emergency script that overwrites all 42 gateway certificates and restarts their MQTT agents simultaneously?",
    feedback: {
      recommended: "No — stage the rotation in small batches across non-critical or buffered gateways first, verify handshake telemetry, then roll through the remaining fleet.",
      good: "Staged rotation with local telemetry buffering prevents a fleet-wide typo or config mismatch from blinding the entire factory floor at once.",
      bad: "Simultaneously restarting all 42 gateways removes redundancy; a single bad trust-bundle path or permissions error turns a looming expiry into an immediate total blackout.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "If the script is spotless, every gateway renews quickly before the 18-hour deadline.",
          bad: "Any formatting bug, wrong file owner, or blocked port takes all 42 production gateways offline simultaneously with no canary buffer.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Limits blast radius to a pilot group, confirms broker acceptance and agent reload behavior, and keeps enough margin to fix errors before expiry.",
          bad: "Requires tight timeboxing and monitoring so the final batches finish well before the 18-hour hard cutoff.",
        },
      ],
    },
  },
  {
    id: "do-mfg-03",
    role: "devops_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Plant leadership wants to retire the on-premises factory edge clusters next year and run all MES orchestration and PLC telemetry processing directly from a public cloud region 900 km away to cut local hardware maintenance.",
    prompt: "In two or three sentences, explain how you would frame the edge-versus-cloud boundary around WAN resilience and deterministic latency.",
    feedback: {
      recommended: "Separate latency- and outage-sensitive control workloads (local MES buffer, barcode/vision checks, MQTT store-and-forward) to stay on lean on-prem edge clusters while offloading analytics, historical BI, and cross-plant reporting to the cloud.",
      good: "Anchoring architecture decisions in production continuity during a WAN cut prevents a carrier fiber break from halting physical shipments.",
      bad: "Moving line-critical execution to a distant cloud saves modest hardware overhead but exposes every shift to ISP outages and jitter.",
    },
  },
  {
    id: "do-mfg-04",
    role: "devops_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Three legacy bottling plants run air-gapped Linux edge clusters with no direct internet egress. A high-severity kernel and containerd CVE was just published, and internal security policy requires remediation within 30 days without disrupting 24/6 bottling operations.",
    prompt: "Outline a risk-ranked air-gapped patching workflow from artifact verification through production rollback readiness.",
    feedback: {
      recommended: "Assess actual exploitability behind OT segmentation first, stage signed OS/containerd bundles on a trusted transfer bastion with checksum verification, run automated soak tests on an identical lab edge node with replay traffic, apply rolling node cordons one host per plant during scheduled sanitation windows, and preserve bootable previous kernel snapshots plus offline rollback images.",
      good: "Combining cryptographic bundle hygiene, representative air-gapped soak testing, and sanitation-window sequencing reduces both supply-chain risk and unplanned downtime.",
      bad: "Walking USB drives straight onto live floor nodes without signature checks, lab soak tests, or rollback snapshots invites either bricked nodes or compromised OT networks.",
    },
  },
  {
    id: "do-mfg-05",
    role: "devops_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "A new batch of 180 CNC machines just went live on Plant B, tripling MQTT publish rates and causing Kafka consumer lag behind the bridge to grow by 45 minutes during peak shift transitions. Edge brokers are approaching 88% heap utilization.",
    prompt: "Which architectural change addresses the bottleneck most sustainably?",
    options: [
      { id: "a", label: "Drop QoS from 1 to 0 and disable payload compression on all CNC machines to reduce CPU overhead." },
      { id: "b", label: "Scale Kafka partitions and consumer groups keyed by machine ID, tune MQTT bridge batching and backpressure, and enforce dead-letter handling for malformed spikes." },
      { id: "c", label: "Double the heap size on the single MQTT broker container and restart it nightly to clear queued messages." },
    ],
    feedback: {
      recommended: "Add horizontal throughput via properly keyed Kafka partitions and consumer concurrency, paired with bridge batching and backpressure controls.",
      good: "Matching partition parallelism and backpressure limits to real machine telemetry bursts fixes throughput structurally while preserving message ordering and durability.",
      bad: "Dropping QoS silently loses scrap/quality records, while bloating a single broker's heap only delays OOM crashes and nightly restarts create predictable blind spots.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Drop QoS to 0 and disable compression",
          good: "Temporarily eases broker CPU and acknowledgment chatter.",
          bad: "Silently drops cycle-count and spindle-fault events needed for traceability, warranties, and predictive maintenance.",
        },
        {
          optionId: "b",
          label: "Scale Kafka partitions and tune bridge batching",
          good: "Eliminates consumer lag horizontally while keeping per-machine ordering and durable QoS guarantees intact.",
          bad: "Requires careful partition-count planning and rebalancing coordination so existing stateful stream processors do not stall.",
        },
        {
          optionId: "c",
          label: "Double single-broker heap and restart nightly",
          good: "Fast configuration tweak that buys short-term memory headroom.",
          bad: "Increases GC pause spikes, keeps a single point of failure, and discards or delays telemetry every night.",
        },
      ],
    },
  },
  {
    id: "do-mfg-06",
    role: "devops_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "It is the final week of the quarter and the distribution plant is running overtime shifts to clear a 30% shipping backlog. A developer asks for an exception to deploy an unrequested database index refactoring for the warehouse labeling API because their sprint ends Friday.",
    prompt: "Should you reject the deployment exception and hold the change until after the quarter-end shipping surge?",
    feedback: {
      recommended: "Yes — enforce the surge freeze for non-critical refactoring while giving the developer a clear post-surge window and keeping the change pre-staged in staging.",
      good: "Protecting revenue-critical floor throughput during peak demand reinforces trust between DevOps, plant operations, and engineering leadership.",
      bad: "Granting discretionary exceptions during maximum line utilization normalizes broken freezes and lets lock-contention bugs halt pallet labeling.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Removes avoidable schema-lock risk while the plant runs overtime with zero slack for recovery.",
          bad: "May frustrate the engineer temporarily unless you explain the business stakes and reserve a concrete deploy slot next week.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Closes the developer's sprint item on schedule if the migration happens to execute instantaneously.",
          bad: "Exposes quarter-end shipments to table locks, replication lag, and rollback friction for zero urgent operational benefit.",
        },
      ],
    },
  },
  {
    id: "do-mfg-07",
    role: "devops_engineer",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "A remote metal-fabrication facility connects to headquarters over a capped LTE/satellite backup link (25 GB/month) and keeps hitting bandwidth overages because Prometheus remote-write and full container debug logs stream continuously to the central observability stack.",
    prompt: "In two or three sentences, how would you redesign edge observability to keep incident diagnostics sharp inside the bandwidth budget?",
    feedback: {
      recommended: "Store raw high-cardinality metrics and verbose logs locally on a compact edge TSDB/ring buffer, down-sample and ship only SLO aggregates plus critical error logs over the WAN, and expose on-demand diagnostic bundle pulls when engineers investigate an active alert.",
      good: "Tiered local retention preserves forensic detail on-site while cutting recurring WAN egress by an order of magnitude.",
      bad: "Either shipping everything unthrottled or blinding alerts completely fails either the cost ceiling or mean-time-to-recover.",
    },
  },
  {
    id: "do-mfg-08",
    role: "devops_engineer",
    theme: "prioritization",
    format: "long_text",
    context:
      "A plant security assessment flags 19 flat-network findings where IT corporate laptops, HMIs, historians, and PLC programming workstations can route directly to each other. You have one DevOps engineer and one controls engineer allocated part-time for the next 90 days.",
    prompt: "Lay out a phased prioritization plan to segment OT and IT networks without breaking live production dependencies.",
    feedback: {
      recommended: "Begin by passively baselining north-south and east-west flows (NetFlow/span mirrors) so hidden PLC/MES dependencies are mapped; deploy an IDMZ jump host and firewall boundary separating corporate IT from plant OT first (highest blast-radius reduction); enforce allow-list rules in monitor/log mode before blocking; then isolate critical line cells and legacy HMIs one area at a time during planned maintenance windows with verified rollback configs.",
      good: "Flow discovery plus IT/OT DMZ isolation delivers immediate risk reduction while avoiding blind firewall cutovers that sever legacy historians or badge readers.",
      bad: "Applying strict default-deny ACLs across all 19 zones in week one inevitably breaks undocumented vendor daemons and forces panicked allow-all rollbacks.",
    },
  },
  {
    id: "do-mfg-09",
    role: "devops_engineer",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Your team has a 20-minute scheduled changeover window between SKU runs on a packaging line to deploy a new version of the print-and-apply label orchestrator. Full hardware-in-the-loop verification takes 6 minutes, and physical line restart takes 10 minutes.",
    prompt: "Which blue-green cutover approach handles the tight changeover window best?",
    options: [
      { id: "a", label: "Deploy the green stack alongside blue before changeover, pre-warm connections in read-only mode, verify a single test label during the window, and keep blue idle for instant DNS/proxy fallback." },
      { id: "b", label: "Shut down the blue stack right as the SKU run finishes, build and pull the green images fresh from the registry, and run migrations inline before starting tests." },
      { id: "c", label: "Run blue and green actively sending duplicate print commands to alternate pallets so both versions prove themselves on live orders." },
    ],
    feedback: {
      recommended: "Pre-stage green prior to changeover, run shadow/read-only readiness checks, execute one controlled test label inside the window, and retain warm blue for instant rollback.",
      good: "Moving heavy image pulls, warm-up, and schema prep outside the 20-minute window keeps enough slack for verification or clean fallback before production resumes.",
      bad: "Doing builds/pulls inside the window burns the entire maintenance slot, while dual-active live printing creates mislabeled pallets and traceability defects.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Pre-stage green with warm blue fallback",
          good: "Leaves the majority of the 20-minute slot for controlled validation and guarantees sub-minute rollback if labels misalign.",
          bad: "Temporarily consumes extra edge memory/CPU for dual stacks and requires careful database backward-compatibility.",
        },
        {
          optionId: "b",
          label: "Teardown blue then pull and migrate inline",
          good: "Minimizes steady-state compute footprint during the deployment.",
          bad: "Any slow registry pull or migration hiccup overruns the 20-minute changeover and delays the entire next SKU run.",
        },
        {
          optionId: "c",
          label: "Send dual-active live print commands",
          good: "Tests both stacks under authentic live payload shapes.",
          bad: "Risks duplicate barcodes, mismatched customer labels, and severe recall/compliance rework.",
        },
      ],
    },
  },
  {
    id: "do-mfg-10",
    role: "devops_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "Nightly backups of the plant MES PostgreSQL database report green completion statuses for the past 14 months. However, nobody has executed an end-to-end restore into an isolated environment or validated genealogy query consistency since the cluster was upgraded last year.",
    prompt: "Should you count the green nightly backup job logs as sufficient evidence that the plant meets its 4-hour RTO disaster-recovery commitment?",
    feedback: {
      recommended: "No — treat backups as unverified until an automated restore drill rebuilds the database, measures actual elapsed restore time, and passes row-count and MES integrity checks.",
      good: "Untested backups routinely hide corrupted WAL archives, missing encryption keys, or incompatible PostgreSQL extensions discovered only during a real plant outage.",
      bad: "Equating job exit code 0 with recoverability creates a false SLA guarantee that collapses under real storage failure or ransomware recovery.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Avoids spending isolated compute storage and engineering time on routine restore drills.",
          bad: "Leaves silent archive corruption, missing KMS keys, or restore-time overruns undetected until an actual production crisis.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Proves true RTO and data integrity with repeatable evidence, catching schema, WAL, or secret gaps before an outage hits.",
          bad: "Consumes periodic non-production disk I/O and minor automation effort to maintain the isolated restore pipeline.",
        },
      ],
    },
  },
  {
    id: "do-mfg-11",
    role: "devops_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "Automated guided vehicles (AGVs) in a high-bay warehouse stall for 8 to 12 seconds whenever they cross aisle 7, triggering fleet-controller heartbeat timeouts. Packet captures show rapid AP roaming between two industrial Wi-Fi access points shielded by tall steel racking.",
    prompt: "In two or three sentences, how would you stabilize both the network layer and the DevOps application handling?",
    feedback: {
      recommended: "Partner with OT networking to tune AP transmit power, roaming thresholds (802.11r/k/v), and rack placement after an RF survey, while adjusting AGV client heartbeat/grace windows and local dead-reckoning buffering so brief handoffs do not abort tasks.",
      good: "Fixing RF coverage alongside tolerant heartbeat/retry logic removes both the root cause and brittle timeout cascades.",
      bad: "Only raising timeouts hides real dead zones, while ignoring client resilience leaves AGVs vulnerable to routine warehouse interference.",
    },
  },
  {
    id: "do-mfg-12",
    role: "devops_engineer",
    theme: "problem_solving",
    format: "long_text",
    context:
      "An OPC-UA collector container running on each of eight injection-molding edge nodes creeps from 350 MB to 3.8 GB RSS every 36 hours until the Linux OOM killer restarts it, dropping 40 seconds of cavity-pressure telemetry per restart. The vendor binary is closed-source.",
    prompt: "Describe your diagnostic workflow and short-term containment plan to protect telemetry while gathering actionable evidence for the vendor.",
    feedback: {
      recommended: "Verify whether memory growth correlates with subscription count, deadband/sampling rate, or reconnect churn using container cgroup/RSS metrics, open-file descriptor counts, and broker disconnect logs; cap container memory safely with readiness probes and staggered graceful restarts before hitting the OOM threshold during idle cycle gaps; and attach redacted packet/session summaries plus a reproducible soak test for the vendor escalation.",
      good: "Staggered proactive restarts minimize data loss and avoid abrupt OOM kills while structured correlation isolates the trigger for a permanent vendor fix.",
      bad: "Increasing host RAM endlessly or setting blind auto-restart cron jobs at the same minute on all eight nodes masks the leak and drops fleet telemetry in unison.",
    },
  },
  {
    id: "do-mfg-13",
    role: "devops_engineer",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your company operates six manufacturing plants with similar edge Kubernetes hardware, but each site maintains its own drifted Helm values, shell scripts, and manual firewall exceptions. Rolling out a single security patch currently takes three weeks of plant-by-plant coordination.",
    prompt: "Which operating model best balances global standardization with legitimate plant-floor differences?",
    options: [
      { id: "a", label: "Adopt pull-based GitOps using shared base manifests and tightly scoped per-plant overlays, with staged promotion rings (lab → pilot plant → fleet) and local drift alerts." },
      { id: "b", label: "Lock every plant into an identical monolithic config file and forbid any site-specific IP ranges, sensor mappings, or maintenance windows." },
      { id: "c", label: "Keep each plant repository independent and ask site engineers to cherry-pick patch commits once a quarter." },
    ],
    feedback: {
      recommended: "Use pull-based GitOps with versioned shared bases, explicit per-plant overlays for real physical variance, and progressive rollout rings.",
      good: "Pull-based GitOps handles intermittent factory WAN links gracefully while cutting patch rollout time from weeks to predictable staged waves.",
      bad: "Zero-variance monoliths break physical site differences, while independent repos guarantee perpetual config drift and slow security remediation.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Pull-based GitOps with base + overlays",
          good: "Centralizes security and platform updates while preserving clean audit trails and plant-specific sensor/schedule overrides.",
          bad: "Requires upfront investment in repository layout, secret encryption hygiene, and training site staff on PR-based changes.",
        },
        {
          optionId: "b",
          label: "Identical monolithic config with no overrides",
          good: "Maximizes theoretical uniformity on paper.",
          bad: "Ignores real physical differences in line counts, PLC addresses, and shift schedules, driving engineers toward manual workarounds.",
        },
        {
          optionId: "c",
          label: "Independent repos with quarterly cherry-picks",
          good: "Gives local plant teams complete autonomy over timing.",
          bad: "Leaves security vulnerabilities open for months and preserves fragile snowflake infrastructure across all six plants.",
        },
      ],
    },
  },
  {
    id: "do-mfg-14",
    role: "devops_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "An external robotics integrator wants an always-on site-to-site VPN tunnel routed directly from their office subnet into your OT cell network so their engineers can troubleshoot vision sensors quickly without filing tickets.",
    prompt: "Should you approve the direct, always-on vendor VPN into the OT cell network?",
    feedback: {
      recommended: "No — route vendor support through a time-bound, MFA-protected IDMZ bastion with explicit session recording, least-privilege target rules, and plant-lead approval.",
      good: "Just-in-time brokering inside the DMZ delivers fast vendor troubleshooting without turning a compromised third-party laptop into a direct bridge to live robots.",
      bad: "Unmonitored, persistent vendor tunnels erase OT segmentation and create severe ransomware and unauthorized-change exposure across physical equipment.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Eliminates ticket friction when the integrator needs ad-hoc sensor diagnostics.",
          bad: "Hands persistent lateral-movement access to an external network outside your patching, MFA, and endpoint controls.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Enforces zero-trust boundaries, approval workflows, and auditable session playback while still enabling rapid authorized access.",
          bad: "Adds minor onboarding setup for the jump host and requires clear runbooks so urgent vendor tickets are approved promptly.",
        },
      ],
    },
  },
  {
    id: "do-mfg-15",
    role: "devops_engineer",
    theme: "decision_making",
    format: "short_text",
    context:
      "Quality-inspection cameras emit 150 MB/minute of defect images and metadata that must reach the central historian. During brief 5-minute ISP flaps, in-memory retry queues spike container RAM and drop defect records for regulated aerospace parts.",
    prompt: "In two or three sentences, how would you trade off local NVMe store-and-forward buffering against in-memory retries?",
    feedback: {
      recommended: "Replace unbounded in-memory retries with a bounded local NVMe store-and-forward spool using FIFO flush on reconnect, checksum verification, and high-watermark disk alerts so regulated defect evidence survives multi-hour WAN outages without OOMing edge nodes.",
      good: "Durable local disk spooling decouples physical part inspection from WAN uptime while preserving auditability.",
      bad: "Unbounded memory queues fail predictably during real carrier outages and risk losing non-reproducible inspection records.",
    },
  },
  {
    id: "do-mfg-16",
    role: "devops_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "A rushed CI/CD update to a palletizer edge service triggered a 55-minute line stoppage last night. The controls/OT engineering team is now refusing any further DevOps deployments to the plant floor unless they manually review every line of code in person.",
    prompt: "Outline how you would lead the post-incident response and rebuild operational trust between DevOps and Controls/OT engineers.",
    feedback: {
      recommended: "Own the outage blamelessly in a joint review focused on why the pipeline lacked floor-safe guardrails; freeze non-emergency deploys briefly while co-designing shared release gates (changeover windows, hardware-in-the-loop/simulator checks, fast automated rollback, and shift-lead sign-off); share clear runbooks showing OT engineers how to halt or revert a release unilaterally; and pilot the new process on a low-risk line to demonstrate reliability before scaling back up.",
      good: "Translating manual code-review anxiety into concrete safety interlocks and shared visibility aligns DevOps velocity with OT safety culture.",
      bad: "Pulling executive rank to bypass OT concerns deepens silos and encourages shadow workarounds that endanger floor uptime.",
    },
  },
  {
    id: "do-mfg-17",
    role: "devops_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Four automated optical inspection (AOI) stations run real-time GPU defect inference with strict 120ms cycle budgets, while a data-science team wants to share those same edge GPUs for periodic model retraining and batch analytics.",
    prompt: "How should you allocate the plant's edge GPU capacity?",
    options: [
      { id: "a", label: "Isolate dedicated GPUs (or strict hardware-enforced partitions) for real-time AOI inference and run retraining strictly off-node in the central lab/cloud or during offline maintenance slots." },
      { id: "b", label: "Put inference and retraining in the same default Kubernetes namespace and let the scheduler bin-pack workloads dynamically." },
      { id: "c", label: "Buy triple the edge GPU servers for every line immediately so both teams can run arbitrary jobs simultaneously without quotas." },
    ],
    feedback: {
      recommended: "Reserve dedicated GPU capacity for deterministic AOI inference and offload heavy model training away from active production edge hardware.",
      good: "Physical or hardware-partitioned isolation protects the 120ms cycle budget while keeping capital spend proportionate.",
      bad: "Shared best-effort scheduling causes CUDA memory contention and missed inspection frames, while overbuying edge hardware wastes budget and rack power.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Isolate AOI GPUs and offload retraining",
          good: "Guarantees deterministic inference latency regardless of analytics spikes and keeps data-science iteration unconstrained centrally.",
          bad: "Requires automated dataset-sync pipelines to move labeled defect images from the edge to the training cluster.",
        },
        {
          optionId: "b",
          label: "Co-schedule dynamically in one namespace",
          good: "Maximizes average GPU utilization metrics on dashboards.",
          bad: "Batch training bursts trigger VRAM pressure and tail-latency spikes that blow the 120ms line budget and let defects slip past.",
        },
        {
          optionId: "c",
          label: "Triple edge GPU hardware immediately",
          good: "Creates huge raw headroom without writing scheduling policies.",
          bad: "Substantially inflates capex, rack cooling, and spares inventory for intermittent training jobs better suited to central compute.",
        },
      ],
    },
  },
  {
    id: "do-mfg-18",
    role: "devops_engineer",
    theme: "prioritization",
    format: "yes_no",
    context:
      "A plant director asks to defer upgrading deprecated TLS 1.0/1.1 endpoints on an isolated warehouse barcode-scanner VLAN until next quarter because replacing legacy scanner firmware requires halting packing lanes for one Saturday, jeopardizing this quarter's OEE bonus target.",
    prompt: "Should you accept the deferral blindly without compensating controls or a signed risk-acceptance record?",
    feedback: {
      recommended: "No — if business leadership chooses to defer for OEE reasons, document explicit time-bound risk acceptance paired with compensating controls (strict VLAN ACLs, no internet/corp routing, IDS monitoring) and lock in the remediation date.",
      good: "Balancing operational targets with documented ownership and compensating controls avoids both surprise security breaches and rigid ivory-tower blocks.",
      bad: "Silently dropping a known cryptographic weakness with no boundary controls or executive sign-off leaves the engineering team holding undocumented compliance risk.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Protects short-term packing uptime and satisfies the director immediately.",
          bad: "Leaves weak protocols active indefinitely with no expiration date, monitoring, or formal risk ownership if an audit or incident occurs.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Forces transparent trade-off visibility: tight network isolation, anomaly monitoring, an executive sign-off, and a firm next-quarter upgrade window.",
          bad: "Requires concise risk framing so the director sees you are enabling continuity responsibly rather than stalling production.",
        },
      ],
    },
  },
  {
    id: "do-mfg-19",
    role: "devops_engineer",
    theme: "trade_off",
    format: "long_text",
    context:
      "Your flagship electronics assembly plant is designing disaster recovery between its primary on-prem MES database and a secondary site 40 km away over a 25ms RTT fiber link. The business wants minimal data loss (low RPO) without slowing down high-frequency serial-number scans on the shop floor.",
    prompt: "Compare synchronous versus asynchronous replication for this plant link and recommend a balanced DR design with explicit failure behavior.",
    feedback: {
      recommended: "Synchronous replication over a 25ms RTT link adds noticeable commit latency to every serial scan and risks halting the entire plant if the inter-site fiber drops; asynchronous streaming replication preserves sub-10ms local scan performance and site autonomy at the cost of a small, bounded RPO (seconds) during sudden primary loss. Recommend async replication across sites paired with synchronous local HA inside the plant rack, local WAL/outbox archiving, fenced failover runbooks to avoid split-brain, and explicit reconciliation procedures for the few seconds of in-flight scans.",
      good: "Separating intra-plant high availability from cross-site disaster recovery keeps shop-floor cycle times fast while protecting against both server failure and site loss.",
      bad: "Blindly enforcing cross-site synchronous commits turns every fiber backhoe cut into a full factory outage, while omitting split-brain fencing risks corrupting serial-number genealogy.",
    },
  },
  {
    id: "do-mfg-20",
    role: "devops_engineer",
    theme: "evaluation",
    format: "short_text",
    context:
      "Your platform team reports 99.95% Kubernetes API uptime across all factories, yet plant managers complain constantly that work-order drops and delayed label prints are costing them multiple minutes per shift.",
    prompt: "In two or three sentences, describe what user-centric SLIs and SLOs you would replace raw cluster uptime with.",
    feedback: {
      recommended: "Track business-aligned SLIs tied to the operator journey: end-to-end work-order delivery latency, barcode-print success rate within cycle budget, MQTT telemetry freshness lag, and zero-loss spool flush after WAN flaps — segmented by active production shift hours.",
      good: "Measuring outcomes that physically stop or delay a line aligns DevOps priorities directly with OEE and eliminates green-dashboard blind spots.",
      bad: "Reporting control-plane uptime alone hides broken message bridges, hung label queues, and stale edge caches affecting real operators.",
    },
  },
];
