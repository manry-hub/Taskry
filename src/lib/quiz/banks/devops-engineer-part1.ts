import type { QuizQuestion } from "@/types/quiz";

export const DEVOPS_ENGINEER_PART1: QuizQuestion[] = [
  {
    id: "do-p1-01",
    role: "devops_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "A canary deployment for the checkout API is at 10% traffic. Latency p99 rose from 180ms to 420ms, error rate stayed at 0.08%, and a critical pricing fix is waiting behind it before peak evening traffic.",
    prompt: "What is your immediate move on the canary rollout?",
    options: [
      { id: "a", label: "Promote the canary to 100% now because error rates are still green." },
      { id: "b", label: "Pause the rollout at 10%, pull traces from slow requests, and hold promotion until the regression is explained." },
      { id: "c", label: "Roll back immediately and reschedule the pricing fix for next week." },
    ],
    feedback: {
      recommended: "Pause at 10%, inspect slow-request traces, and decide between roll-forward, hotfix, or rollback with data.",
      good: "Halting promotion contains blast radius while letting you separate a real bottleneck from cache cold-start noise before peak traffic.",
      bad: "Promoting on error rate alone can trigger a tail-latency meltdown under peak load, while blindly deferring a critical fix leaves business risk open.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Promote to 100% now",
          good: "Gets the pricing fix live quickly if the latency spike turns out to be transient.",
          bad: "A 2.3x p99 jump under peak concurrency easily cascades into timeouts, retries, and connection-pool exhaustion.",
        },
        {
          optionId: "b",
          label: "Pause at 10% and investigate traces",
          good: "Caps impact to a small traffic slice and gives concrete evidence on whether the regression is fixable or warrants rollback.",
          bad: "Consumes a few minutes of on-call attention while the pricing fix stays delayed if you fail to set a clear timebox.",
        },
        {
          optionId: "c",
          label: "Roll back and defer a week",
          good: "Immediately restores baseline latency with zero risk to peak traffic.",
          bad: "Overreacts without diagnosing a potentially trivial issue and leaves the critical pricing defect unpatched for days.",
        },
      ],
    },
  },
  {
    id: "do-p1-02",
    role: "devops_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Production Terraform runs keep reporting drift on security group rules every morning. Investigation shows the support team manually opens temporary ports during customer debugging sessions and forgets to close them.",
    prompt: "Should you revoke manual console write access to production security groups immediately, before building a self-service workflow?",
    feedback: {
      recommended: "No — deploy a lightweight temporary-access path or automated expiry first, then lock down console writes.",
      good: "Balancing least privilege with operational continuity stops permanent drift without blinding support during live customer outages.",
      bad: "Either leaving wide-open console writes indefinitely or abruptly blocking emergency debugging without an alternative creates avoidable risk.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Eliminates unreviewed firewall drift and closes an active security exposure right away.",
          bad: "Leaves support unable to respond to urgent customer issues, likely pushing them toward shadow workarounds or escalating every ticket to DevOps.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Gives time to ship a time-bound, auditable workflow (such as SSM Session Manager or auto-expiring rules) before locking down IAM.",
          bad: "Leaves production firewall drift active unless you set a firm cutoff date and add automated drift alerting immediately.",
        },
      ],
    },
  },
  {
    id: "do-p1-03",
    role: "devops_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Leadership wants active-active multi-region failover completed this quarter because one competitor published an uptime report. Your single-region setup currently meets its 99.9% SLO with zero regional outages in two years.",
    prompt: "In two or three sentences, how would you reframe the reliability roadmap around actual risk and cost?",
    feedback: {
      recommended: "Quantify the cost and complexity of active-active (data replication, conflict resolution, ongoing drills) versus targeted improvements like automated single-region recovery, backup restores, and multi-AZ resilience.",
      good: "Anchoring the conversation in RTO/RPO targets and customer-impact data lets leadership choose a proportionate investment.",
      bad: "Agreeing to active-active purely for competitive optics wastes engineering capacity and often lowers reliability through distributed failure modes.",
    },
  },
  {
    id: "do-p1-04",
    role: "devops_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "An internal audit reveals that 14 production microservices share a single long-lived database credential stored in a Kubernetes Secret synced manually by two senior engineers. One of those engineers is leaving next month.",
    prompt: "Outline a risk-ranked migration plan to eliminate the shared secret and offboard cleanly without triggering a production outage.",
    feedback: {
      recommended: "Start with inventory and short-term credential rotation, adopt external secrets management with per-service identities and automated rotation, then revoke the shared credential only after observability confirms zero remaining callers.",
      good: "Sequencing discovery, dual-credential transition, per-service RBAC, and verified cutover eliminates both the departing-engineer bus factor and outage risk.",
      bad: "Rotating the shared password blindly breaks all 14 services simultaneously, while postponing rotation leaves departed-staff access open indefinitely.",
    },
  },
  {
    id: "do-p1-05",
    role: "devops_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your CI pipeline takes 28 minutes because it runs the full end-to-end browser suite on every commit. Developers are batching unrelated PRs together to avoid waiting, which makes rollbacks painful.",
    prompt: "Which change delivers the best balance of CI speed and deployment safety?",
    options: [
      { id: "a", label: "Disable the end-to-end suite in CI and rely on manual QA before weekly releases." },
      { id: "b", label: "Split the pipeline: fast unit, lint, and smoke checks on PRs, and full E2E sharded asynchronously in a merge queue or staging gate." },
      { id: "c", label: "Triple CI runner hardware immediately to keep running the full suite synchronously on every push." },
    ],
    feedback: {
      recommended: "Tier the pipeline so PR feedback stays fast while full E2E runs sharded on merge or pre-release gates.",
      good: "Shorter PR loops restore small, reversible commits without stripping away automated regression protection.",
      bad: "Dropping automated tests pushes defects to users, while brute-forcing hardware hides poor test layering and inflates CI spend.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Disable E2E and rely on manual QA",
          good: "Cuts PR wait time to minutes immediately.",
          bad: "Reintroduces slow release bottlenecks and lets critical checkout or auth regressions slip into production.",
        },
        {
          optionId: "b",
          label: "Tier checks with sharded merge-queue E2E",
          good: "Keeps developer feedback crisp while preserving full regression coverage before code reaches production.",
          bad: "Requires modest CI config work and clear ownership when an async merge-queue test turns flaky.",
        },
        {
          optionId: "c",
          label: "Triple runner hardware only",
          good: "Lowers wall-clock time without restructuring the test suite.",
          bad: "Raises monthly compute bills sharply while leaving flaky, unlayered tests free to grow slower over time.",
        },
      ],
    },
  },
  {
    id: "do-p1-06",
    role: "devops_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "After a 40-minute billing outage caused by a bad Helm values override, a VP asks the postmortem meeting to identify which engineer approved the pull request so they can be 'held accountable.'",
    prompt: "Should you push back in the meeting and redirect the review away from individual blame?",
    feedback: {
      recommended: "Yes — calmly defend a blameless postmortem and redirect focus to missing schema validation, canary checks, and approval guardrails.",
      good: "Protecting psychological safety ensures engineers surface latent risks and near-misses instead of hiding errors before the next incident.",
      bad: "Naming an individual satisfies short-term frustration while leaving the systemic gap wide open for the next reviewer to hit.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Preserves trust across the org and steers action items toward durable technical controls like automated values validation and progressive delivery.",
          bad: "Can feel uncomfortable when challenging an executive publicly, so frame it around lowering future outage probability rather than excusing mistakes.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Avoids immediate tension with leadership during the review.",
          bad: "Teaches teams to conceal mistakes and slows incident response, while failing to fix the workflow that allowed a single typo to take down billing.",
        },
      ],
    },
  },
  {
    id: "do-p1-07",
    role: "devops_engineer",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "Monthly observability spend jumped from $18,000 to $46,000 after three services enabled DEBUG-level JSON logging in production and started emitting unbounded user-ID metric labels.",
    prompt: "Name the first three concrete actions you would take to bring observability costs back under control without blinding on-call engineers.",
    feedback: {
      recommended: "Sample or lower DEBUG log verbosity at ingestion, drop or aggregate high-cardinality metric labels (like user IDs), and add per-team ingestion budgets with anomaly alerts.",
      good: "Cutting noisy volume and cardinality fixes the root cost driver while preserving SLO dashboards, error traces, and incident forensics.",
      bad: "Blanket-dropping all logs or canceling retention policies slashes bills temporarily but cripples incident debugging.",
    },
  },
  {
    id: "do-p1-08",
    role: "devops_engineer",
    theme: "prioritization",
    format: "long_text",
    context:
      "Your two-person platform team starts the sprint with four urgent requests: (1) patching a publicly exposed container base-image CVE with a known exploit, (2) reducing on-call pager noise averaging 35 alerts per night, (3) onboarding a new staging environment for a marketing microsite, and (4) evaluating a service mesh.",
    prompt: "Rank these four items from highest to lowest priority and justify your sequence based on risk, burnout, and business impact.",
    feedback: {
      recommended: "1. Patch the exploitable exposed CVE, 2. Cut chronic pager fatigue to restore alert signal and team capacity, 3. Deliver the marketing staging environment with a minimal reusable template, 4. Defer the service mesh evaluation until concrete mTLS or traffic-shaping needs justify it.",
      good: "Sequencing active security exposure ahead of sustainability and templateable requests keeps production safe without starving feature delivery.",
      bad: "Prioritizing a speculative service mesh or low-risk staging work ahead of an actively exploitable CVE leaves critical risk unaddressed.",
    },
  },
  {
    id: "do-p1-09",
    role: "devops_engineer",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Your Kubernetes cluster uses Horizontal Pod Autoscaling on CPU, but the API frequently receives sharp flash-sale bursts. Pods take 75 seconds to become ready, so requests fail before new replicas finish booting.",
    prompt: "Which trade-off makes the most sense for handling these flash-sale bursts?",
    options: [
      { id: "a", label: "Keep minimal replicas 24/7 and rely solely on faster CPU scraping intervals." },
      { id: "b", label: "Maintain modest warm headroom, add scheduled pre-scaling for known events, and optimize container startup time." },
      { id: "c", label: "Permanently run 5x peak replica count across every namespace." },
    ],
    feedback: {
      recommended: "Combine warm headroom, scheduled pre-scaling for known bursts, and faster pod readiness.",
      good: "Addressing both lead time and burst predictability absorbs traffic spikes at reasonable cost without wasting idle compute all week.",
      bad: "Faster metric scraping cannot beat a 75-second cold start, and permanent 5x overprovisioning burns FinOps budget unnecessarily.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Minimal replicas with faster CPU scraping",
          good: "Keeps baseline cloud compute spend as low as possible.",
          bad: "Still leaves a 75-second availability gap during every sudden spike because startup latency dominates reaction time.",
        },
        {
          optionId: "b",
          label: "Warm headroom, pre-scaling, and faster startup",
          good: "Directly targets cold-start latency and predictable surges while staying disciplined on everyday cloud spend.",
          bad: "Requires lightweight coordination with marketing/product calendars and a focused pass on image size or initialization logic.",
        },
        {
          optionId: "c",
          label: "Permanent 5x peak replicas",
          good: "Virtually eliminates flash-sale scale-out delays.",
          bad: "Massively inflates monthly compute spend and hides real startup-time inefficiencies in the service.",
        },
      ],
    },
  },
  {
    id: "do-p1-10",
    role: "devops_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "Automated nightly database snapshots have reported 'Success' for 14 months, but nobody has performed a full restore into an isolated environment during that time.",
    prompt: "Can you truthfully certify that the company's database backup and recovery process meets its 1-hour RTO?",
    feedback: {
      recommended: "No — an untested backup is an unverified assumption, not a valid recovery guarantee.",
      good: "Insisting on periodic automated restore drills verifies data integrity, decryption keys, IAM permissions, and actual wall-clock recovery time.",
      bad: "Trusting snapshot-creation status codes alone frequently fails during real incidents due to corrupt tables, missing KMS keys, or multi-hour restore durations.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Avoids adding restore-test compute costs and scheduling effort.",
          bad: "Misrepresents recovery readiness to leadership and compliance auditors with zero proof the backup actually restores within an hour.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Sets an honest baseline and justifies scheduling automated restore verification with measured RTO timings.",
          bad: "Creates short-term friction with stakeholders expecting a quick sign-off, unless paired with a clear plan to run the first drill.",
        },
      ],
    },
  },
  {
    id: "do-p1-11",
    role: "devops_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "On-call engineers received 180 pages in the past 7 days. Over 80% auto-resolved within 3 minutes before anyone even opened a laptop, and two engineers now mute Slack notifications overnight.",
    prompt: "What immediate policy and alert-tuning changes would you make this week to restore signal trust?",
    feedback: {
      recommended: "Demote non-actionable flapping alerts to tickets or dashboards, shift paging triggers to SLO burn-rate alerts with short recovery windows, and assign explicit owners to remove or fix any alert that fires twice without human action.",
      good: "Treating alert fatigue as an urgent reliability defect protects both responder health and incident detection speed.",
      bad: "Telling engineers to 'pay closer attention' or simply adding more escalation layers deepens burnout without fixing noisy thresholds.",
    },
  },
  {
    id: "do-p1-12",
    role: "devops_engineer",
    theme: "problem_solving",
    format: "long_text",
    context:
      "A Kubernetes worker node pool upgraded smoothly in staging, but in production pods are stuck in Pending with 'Insufficient memory' even though cluster dashboards show 35% free memory overall.",
    prompt: "Walk through how you would diagnose the discrepancy and unblock the stuck pods without risking healthy workloads.",
    feedback: {
      recommended: "Inspect pod events and scheduler reasons, compare aggregate memory against per-node allocatable capacity and requests vs actual usage, check node taints/tolerations, affinity rules, PDBs, and fragmentation caused by oversized daemonsets or unaligned pod requests.",
      good: "Distinguishing scheduler-visible requests and placement constraints from actual utilization immediately reveals why a cluster looks idle yet cannot place new pods.",
      bad: "Blindly draining nodes or deleting pending pods amplifies disruption and ignores fragmentation or mis-sized resource requests.",
    },
  },
  {
    id: "do-p1-13",
    role: "devops_engineer",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Engineering has grown from 12 to 65 developers. Every team currently maintains its own custom Dockerfile, Terraform module fork, and GitHub Actions workflow, causing inconsistent security scans and slow onboarding.",
    prompt: "What platform strategy best balances developer velocity with consistency?",
    options: [
      { id: "a", label: "Mandate that the DevOps team personally writes and owns every team's CI/CD and Terraform code." },
      { id: "b", label: "Publish versioned 'golden path' templates and reusable modules with built-in security checks, allowing documented opt-outs when justified." },
      { id: "c", label: "Leave every team completely independent and run a quarterly spreadsheet audit." },
    ],
    feedback: {
      recommended: "Provide versioned golden-path templates and reusable modules with automated guardrails and escape hatches.",
      good: "Paved roads let product teams move fast with secure defaults while avoiding a central DevOps bottleneck.",
      bad: "Centralizing every file creates an unscalable ticket queue, while total fragmentation multiplies security and maintenance debt.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Centralize ownership in DevOps",
          good: "Enforces strict uniformity across all repositories.",
          bad: "Turns DevOps into a release bottleneck for 65 developers and slows delivery drastically.",
        },
        {
          optionId: "b",
          label: "Versioned golden-path templates",
          good: "Makes the secure, compliant option the easiest path while keeping ownership distributed and supporting rare edge cases.",
          bad: "Requires treating internal templates like products with documentation, semver releases, and deprecation notices.",
        },
        {
          optionId: "c",
          label: "Independent repos with quarterly audits",
          good: "Gives teams maximum short-term freedom.",
          bad: "Allows critical security gaps to linger for months and wastes engineering time rediscovering the same CI problems.",
        },
      ],
    },
  },
  {
    id: "do-p1-14",
    role: "devops_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A security scanner flags a critical RCE vulnerability in an open-source image-processing library bundled inside a container that only handles authenticated internal admin uploads behind a VPN.",
    prompt: "Is it acceptable to classify this container as 'low risk, no patch needed' purely because it is behind a VPN?",
    feedback: {
      recommended: "No — keep it prioritized for patching and verify compensating controls rather than relying on network perimeter alone.",
      good: "Defense-in-depth assumes internal networks can be reached via compromised credentials, SSRF, or lateral movement, so unpatched RCEs stay real risks.",
      bad: "Treating a VPN as an absolute security boundary encourages ignored CVEs and exposes internal infrastructure to single-point-of-failure compromise.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Saves short-term patching work during a busy sprint.",
          bad: "Relies solely on perimeter security and leaves a high-impact RCE available for lateral movement or malicious insider abuse.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Applies realistic severity adjustment (e.g., high instead of emergency-halt) while scheduling a timely patch and confirming least-privilege container runtime controls.",
          bad: "Requires tracking the remediation ticket and validating runtime isolation instead of silently dismissing the alert.",
        },
      ],
    },
  },
  {
    id: "do-p1-15",
    role: "devops_engineer",
    theme: "decision_making",
    format: "short_text",
    context:
      "Your team is debating blue-green deployments versus canary deployments for a monolithic PostgreSQL-backed web app that runs schema migrations on startup.",
    prompt: "Which rollout strategy fits better here, and what database migration rule must accompany it?",
    feedback: {
      recommended: "Blue-green with expand-and-contract (backward-compatible) schema migrations fits cleanly because instant traffic flip-back only works if the previous app version still runs against the updated schema.",
      good: "Coupling the deployment strategy to database compatibility prevents destructive rollbacks that corrupt or break live queries.",
      bad: "Assuming either blue-green or canary alone guarantees safe rollbacks ignores shared database state during version transitions.",
    },
  },
  {
    id: "do-p1-16",
    role: "devops_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "A senior backend engineer resists adopting zero-trust service-to-service authentication (mTLS and scoped service tokens), arguing that 'the VPC is already private and mTLS just slows debugging down.'",
    prompt: "How would you address their concerns, build buy-in, and roll out zero-trust auth without alienating the team?",
    feedback: {
      recommended: "Acknowledge the real debugging friction, frame the threat model around blast radius and compliance, pilot mTLS on one non-critical service pair with clear observability/cert-inspection tooling, and automate certificate rotation so developers never manage certs manually.",
      good: "Pairing concrete security rationale with low-friction developer ergonomics turns skeptics into partners.",
      bad: "Forcing an opaque mTLS layer overnight without debug runbooks drives teams to disable enforcement the moment an incident hits.",
    },
  },
  {
    id: "do-p1-17",
    role: "devops_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Your FinOps review finds $22,000/month in potential cloud savings: $14,000 from rightsizing oversized non-prod RDS and EC2 instances, $5,000 from switching predictable baseline compute to Savings Plans, and $3,000 from rewriting a working data pipeline into serverless.",
    prompt: "Where should your team allocate effort first?",
    options: [
      { id: "a", label: "Rewrite the working data pipeline into serverless to modernize the stack." },
      { id: "b", label: "Rightsize oversized non-prod resources and apply Savings Plans to predictable baseline compute first." },
      { id: "c", label: "Cut production database instances in half immediately without load testing." },
    ],
    feedback: {
      recommended: "Capture low-effort, high-yield savings first: non-prod rightsizing and commitment-based discounts on stable workloads.",
      good: "Maximizing savings per engineering hour frees budget quickly with minimal operational risk to production.",
      bad: "Rewriting a stable pipeline yields the smallest return for the highest effort, while blindly slashing prod capacity invites outages.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Rewrite the data pipeline",
          good: "Produces a modern architecture that may scale more elastically later.",
          bad: "Spends weeks of engineering effort for the smallest dollar saving while introducing migration bugs into a working system.",
        },
        {
          optionId: "b",
          label: "Rightsize non-prod and buy Savings Plans",
          good: "Captures roughly 86% of the identified savings quickly with negligible risk to production availability.",
          bad: "Requires periodic review of instance utilization so commitment coverage stays aligned as architecture evolves.",
        },
        {
          optionId: "c",
          label: "Halve production DBs blindly",
          good: "Shows an immediate drop on next week's cloud forecast.",
          bad: "Risks severe memory pressure, throttling, and customer-facing outages under peak load.",
        },
      ],
    },
  },
  {
    id: "do-p1-18",
    role: "devops_engineer",
    theme: "prioritization",
    format: "yes_no",
    context:
      "A product manager asks you to skip setting up staging smoke tests and error-budget alerts for a new payments integration so it can launch two days earlier before a trade show.",
    prompt: "Should you agree to launch the payments integration without basic health monitoring and smoke tests?",
    feedback: {
      recommended: "No — offer a slimmed-down launch checklist (critical-path smoke test, webhook error alert, and instant feature-flag rollback) that takes hours, not days.",
      good: "Minimum viable observability protects revenue and demo credibility at the trade show without blocking the launch unnecessarily.",
      bad: "Shipping a payments integration blind turns a minor config typo into silent revenue loss discovered by customers first.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Hits the trade show deadline with zero delay from platform work.",
          bad: "Leaves the team completely blind to failed charges, stuck webhooks, or timeout spikes during peak visibility.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Establishes a fast, practical safety floor—one synthetic payment check, failure-rate alert, and kill switch—before live traffic arrives.",
          bad: "Requires negotiating firmly so stakeholders understand you are scoping down checks rather than stalling the release.",
        },
      ],
    },
  },
  {
    id: "do-p1-19",
    role: "devops_engineer",
    theme: "trade_off",
    format: "short_text",
    context:
      "You are evaluating two container image strategies: minimal distroless images versus standard Alpine/Debian images with shells and debugging utilities installed.",
    prompt: "Summarize the core trade-off and explain how you can get the security benefit of distroless without losing production debugging ability.",
    feedback: {
      recommended: "Distroless shrinks attack surface and CVE churn at the cost of no built-in shell; pair distroless in production with Kubernetes ephemeral debug containers or strong external telemetry so engineers can still troubleshoot live pods.",
      good: "Resolving the trade-off operationally keeps images lean and secure while preserving fast incident triage.",
      bad: "Choosing full utility images solely for occasional SSH-style debugging leaves unnecessary CVEs and live exploit tools inside every production pod.",
    },
  },
  {
    id: "do-p1-20",
    role: "devops_engineer",
    theme: "evaluation",
    format: "long_text",
    context:
      "Your VP asks for a concise quarterly engineering report proving whether the new DevOps platform investments actually improved reliability and delivery speed—not just a list of tools deployed.",
    prompt: "Which four to six metrics would you include, how would you pair speed with stability, and what vanity metrics would you deliberately leave out?",
    feedback: {
      recommended: "Report DORA metrics (deployment frequency, lead time for changes, change failure rate, failed deployment recovery time) alongside SLO error-budget burn and on-call page volume per engineer. Omit vanity metrics like lines of YAML written, container count, or raw alert totals without severity context.",
      good: "Pairing throughput with stability shows whether delivery is getting both faster and safer, directly tying platform work to business outcomes.",
      bad: "Counting migrated microservices or deployed tools proves activity rather than reliability or developer productivity gains.",
    },
  },
  {
    id: "do-p1-21",
    role: "devops_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "During a severe cloud-provider regional incident, your primary database and stateless API are down. You have a cross-region backup ready, but the provider status page says 'investigating, ETA unknown.'",
    prompt: "What governs your decision to trigger a full cross-region failover?",
    options: [
      { id: "a", label: "Trigger failover after the very first failed health check." },
      { id: "b", label: "Follow a pre-defined outage-duration threshold tied to your RTO, data-loss tolerance (RPO), and incident-commander sign-off." },
      { id: "c", label: "Wait indefinitely until the cloud provider marks the region fully resolved." },
    ],
    feedback: {
      recommended: "Use pre-agreed RTO/RPO decision criteria and explicit incident-commander authorization.",
      good: "Clear failover triggers eliminate panic-driven split-brain failovers while preventing paralysis during prolonged regional outages.",
      bad: "Hair-trigger failovers risk data divergence during brief blips, while waiting indefinitely breaches customer SLAs unnecessarily.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Fail over on first failed health check",
          good: "Minimizes hesitation if the outage truly lasts hours.",
          bad: "Turns a transient network hiccup into a destructive failover with potential data loss and painful failback.",
        },
        {
          optionId: "b",
          label: "Pre-defined RTO/RPO trigger and IC sign-off",
          good: "Balances speed with discipline, ensuring everyone understands the data-loss and failback implications before committing.",
          bad: "Requires having documented and rehearsed the failover runbook before the crisis actually happens.",
        },
        {
          optionId: "c",
          label: "Wait indefinitely for provider resolution",
          good: "Avoids the operational complexity of failing back later.",
          bad: "Surrenders control of your own SLA to a third-party timeline that can stretch from minutes to half a day.",
        },
      ],
    },
  },
  {
    id: "do-p1-22",
    role: "devops_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A single microservice's CI job fails intermittently about 15% of the time with no code changes. Teams routinely click 'Re-run failed jobs' until it turns green.",
    prompt: "Should you keep allowing manual re-runs as the default workaround instead of quarantining or fixing the flaky test?",
    feedback: {
      recommended: "No — quarantine the flaky test out of the blocking gate immediately, file a tracked fix with an owner, and monitor flake rate so real regressions stop getting normalized away.",
      good: "Stopping the 'click re-run until green' habit restores trust in red builds and prevents real defects from slipping through during retry fatigue.",
      bad: "Accepting 15% flakiness wastes runner minutes, erodes developer confidence in CI, and trains teams to ignore genuine test failures.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Unblocks individual PRs in the moment without touching the test suite.",
          bad: "Normalizes ignoring red CI signals, multiplies wasted build minutes, and masks real race conditions hiding inside the flake.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Protects CI signal integrity by isolating unreliable tests into a non-blocking report while assigning remediation.",
          bad: "Requires light governance so quarantined tests actually get fixed or deleted instead of lingering forever.",
        },
      ],
    },
  },
  {
    id: "do-p1-23",
    role: "devops_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Several teams store secrets in encrypted Git files (SOPS), while newer services use AWS Secrets Manager directly, and one legacy app still pulls `.env` files from a shared bastion server.",
    prompt: "How would you rationalize secret management across the company over the next two quarters without forcing a risky big-bang rewrite?",
    feedback: {
      recommended: "Define one target standard (central secrets manager with workload identity and audit logs), migrate the legacy `.env` app first to retire the highest risk, block new services from adding alternative patterns, and gradually bridge SOPS repos with automation during normal service releases.",
      good: "Phased convergence retires the worst exposure first and lets teams migrate safely within existing delivery cycles.",
      bad: "Freezing product work for a big-bang secrets rewrite delays business goals and creates rushed cutovers.",
    },
  },
  {
    id: "do-p1-24",
    role: "devops_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "You are about to run a Terraform apply that replaces the primary NAT Gateway and modifies route tables in production to enable VPC Flow Logs and IPv6 egress.",
    prompt: "Describe the pre-flight checks, change-safety guardrails, and rollback plan you would execute before and during this apply.",
    feedback: {
      recommended: "Review the exact Terraform plan line-by-line for unintended resource destruction, validate in staging with identical CIDR/route structure, schedule during low traffic with an out-of-band communication channel, apply changes incrementally (additive first, destructive/replacement second), verify active egress via synthetic probes, and keep previous route-table snapshots ready for fast revert.",
      good: "Separating additive observability changes from disruptive network replacements dramatically reduces blast radius and speeds recovery if routing breaks.",
      bad: "Running an unreviewed multi-change Terraform apply on production networking can sever outbound API calls, package registries, and control-plane links simultaneously.",
    },
  },
  {
    id: "do-p1-25",
    role: "devops_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Two SREs disagree on SLO targets for an internal analytics dashboard used only by 20 finance staff during business hours. One proposes 99.99% availability 24/7; the other proposes 99.5% during business hours.",
    prompt: "Which SLO target should you approve?",
    options: [
      { id: "a", label: "99.99% 24/7 so every service follows the exact same gold-standard SLO." },
      { id: "b", label: "99.5% during business hours, aligned with actual user impact and staffing cost." },
      { id: "c", label: "No SLO at all because internal tools never affect revenue." },
    ],
    feedback: {
      recommended: "Set a 99.5% business-hours SLO matched to actual user impact.",
      good: "Proportional SLOs prevent unnecessary overnight paging and over-engineered redundancy while still protecting finance workflows when they matter.",
      bad: "A blanket 99.99% target wastes budget and responder energy on a non-customer-facing tool, while zero SLO lets degradation drag on unchecked.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "99.99% 24/7",
          good: "Keeps SLO reporting uniform across every team's dashboard.",
          bad: "Allows only ~4 minutes of downtime per month, forcing expensive HA architecture and 3 a.m. pages for a tool nobody opens overnight.",
        },
        {
          optionId: "b",
          label: "99.5% during business hours",
          good: "Aligns reliability expectations with real user need, preserving on-call focus for revenue-critical customer services.",
          bad: "Requires communicating clearly to finance stakeholders what expected maintenance windows look like outside business hours.",
        },
        {
          optionId: "c",
          label: "No SLO at all",
          good: "Avoids maintaining one more metric and dashboard.",
          bad: "Leaves finance staff with no clear reliability expectation and risks month-end reporting delays.",
        },
      ],
    },
  },
  {
    id: "do-p1-26",
    role: "devops_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "During a chaotic severity-1 incident, the most experienced principal engineer keeps jumping between database queries, Slack updates, and Kubernetes rollbacks simultaneously without delegating.",
    prompt: "As the incident commander, should you step in and explicitly reassign coordination and individual investigation tracks?",
    feedback: {
      recommended: "Yes — assign clear single-threaded roles (communications lead, DB investigator, rollback operator) so the principal engineer can focus deeply on technical diagnosis.",
      good: "Clear command structure stops duplicated commands, missed customer updates, and cognitive overload during high-stakes outages.",
      bad: "Letting one hero juggle every track creates conflicting actions and slows recovery even when that person is technically brilliant.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Protects focus, keeps stakeholder updates consistent, and prevents accidental state conflicts like simultaneous rollbacks and config edits.",
          bad: "Can feel momentarily assertive with a senior peer, so frame it as clearing coordination noise so they can solve the hard technical problem.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Avoids stepping on a respected engineer's autonomy in the heat of the moment.",
          bad: "Leaves stakeholders in the dark and increases the chance of a fatigued mistake while one person carries the entire incident.",
        },
      ],
    },
  },
];
