import type { QuizQuestion } from "@/types/quiz";

export const CTO_PART1: QuizQuestion[] = [
  {
    id: "cto-p1-01",
    role: "cto",
    theme: "situational",
    format: "single_choice",
    context:
      "Your 90-person engineering org is organized into separate Frontend, Backend, Data, and Mobile guilds. Every medium-sized product launch now requires four handoffs, three synchronized release trains, and two weeks of integration triage. Cycle time has doubled over the past year while customer satisfaction dropped 11 points.",
    prompt: "Which org topology move best restores delivery flow over the next two quarters?",
    options: [
      {
        id: "a",
        label: "Reorganize into cross-functional, stream-aligned squads owning end-to-end customer outcomes, backed by a lean platform team.",
      },
      {
        id: "b",
        label: "Keep the functional guilds intact and add a central program-management layer to coordinate cross-team dependencies.",
      },
      {
        id: "c",
        label: "Merge Frontend and Backend into a single full-stack pool that picks tickets dynamically from a shared sprint backlog.",
      },
    ],
    feedback: {
      recommended:
        "Shift to stream-aligned squads aligned to business domains, supported by a small platform team to handle shared tooling, CI/CD, and observability.",
      good:
        "Aligning team boundaries with product value streams minimizes cross-team coordination overhead (Conway's Law) and gives each squad clear accountability for outcomes and production health.",
      bad:
        "Adding more coordinators institutionalizes slow handoffs, while an undifferentiated ticket pool destroys domain context and long-term architectural ownership.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Stream-aligned squads + lean platform team",
          good:
            "Removes multi-team release bottlenecks, shortens feedback loops from customer insight to deploy, and builds durable domain ownership.",
          bad:
            "Triggers short-term reorg friction and requires strong tech leads to prevent duplicated infrastructure across squads.",
        },
        {
          optionId: "b",
          label: "Keep guilds + add program managers",
          good:
            "Avoids immediate team disruption and makes dependency slippage more visible on executive status dashboards.",
          bad:
            "Adds process overhead without removing the underlying architectural and organizational handoffs causing the delay.",
        },
        {
          optionId: "c",
          label: "Single shared full-stack ticket pool",
          good:
            "Maximizes short-term utilization on paper when ticket volume fluctuates unpredictably.",
          bad:
            "Eliminates deep domain expertise, increases context-switching cost, and leaves no team accountable for reliability or debt.",
        },
      ],
    },
  },
  {
    id: "cto-p1-02",
    role: "cto",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A 14-engineer startup runs a modular Rails monolith serving 8,000 paying customers at 99.97% uptime. After reading a tech blog about hyperscale architecture, two senior engineers propose spending four months splitting the app into 11 Kubernetes-hosted microservices to 'future-proof' the platform before your Series B fundraise.",
    prompt:
      "Should you approve decomposing the monolith into 11 microservices right now?",
    feedback: {
      recommended:
        "No. Keep the modular monolith and invest in strict internal domain boundaries, CI speed, and targeted extraction only when an actual scaling or team-autonomy bottleneck appears.",
      good:
        "At 14 engineers, distributed systems overhead (service discovery, distributed tracing, contract versioning, partial failures) would halve feature velocity right when Series B requires maximum product traction.",
      bad:
        "Premature decomposition trades simple in-process refactoring for network boundaries, operational toil, and months of zero customer-visible progress.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Only defensible for a single isolated workload with wildly different compute/scaling characteristics—such as video transcoding or ML inference—not a blanket rewrite.",
          bad:
            "Overloads a 14-person team with Kubernetes, distributed transactions, and multi-repo CI/CD complexity, stalling roadmap delivery ahead of fundraising.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Preserves high iteration speed, keeps debugging and deployment simple, and lets you enforce clean module seams inside the monolith so future extractions stay cheap.",
          bad:
            "Requires active boundary enforcement (lint rules, schema ownership, CI checks) so the monolith does not gradually turn into a tangled ball of mud.",
        },
      ],
    },
  },
  {
    id: "cto-p1-03",
    role: "cto",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your Q3 board deck allocates 25% of engineering capacity to paying down legacy billing debt and upgrading CI/CD reliability. The CFO pushes back, saying the board only cares about net-new ARR features and churn reduction.",
    prompt:
      "In 2–3 sentences, how do you reframe that 25% engineering investment in business language the board will approve?",
    feedback: {
      recommended:
        "Tie the investment directly to measurable revenue protection and velocity outcomes: faster enterprise deal close rates, reduced billing-defect churn, lower incident-driven SLA credits, and higher feature throughput per engineer next year.",
      good:
        "Translating internal engineering health into unit economics, churn risk, and time-to-market lets executives evaluate tech debt as a capital allocation decision rather than an engineering wish list.",
      bad:
        "Talking about 'clean code,' 'modern tooling,' or 'developer happiness' invites immediate cuts because boards fund business risk reduction and compounding growth, not internal aesthetics.",
    },
  },
  {
    id: "cto-p1-04",
    role: "cto",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Engineers across three squads have started pasting proprietary source code, customer support logs, and draft SQL migrations into public consumer LLM chat tools to speed up debugging. Meanwhile, Sales is pitching an AI-powered contract summarizer to healthcare and financial-services prospects who strictly prohibit third-party model training on their data.",
    prompt:
      "Outline a practical AI governance framework you would roll out in 30 days to reduce IP, privacy, and regulatory risk without banning AI tooling outright.",
    feedback: {
      recommended:
        "Publish a clear tiered data-classification policy, procure zero-data-retention enterprise AI tooling (with BAAs/DPAs and SSO), enforce technical guardrails (DLP/secrets scanning and egress controls), add lightweight model/vendor review checkpoints, and pair policy with practical developer enablement.",
      good:
        "A risk-proportional framework closes the shadow-AI gap by giving engineers safe, sanctioned defaults while protecting customer trust, enterprise deal eligibility, and intellectual property.",
      bad:
        "Issuing a blanket ban drives usage underground, while writing an unenforceable PDF policy without enterprise tooling or data-flow controls leaves the company exposed to immediate breach and compliance failures.",
    },
  },
  {
    id: "cto-p1-05",
    role: "cto",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your B2B SaaS platform differentiates on proprietary supply-chain forecasting algorithms. Product now wants an embedded customer-facing workflow automation builder (approvals, webhooks, email triggers) within six months. Building it cleanly would pull six engineers off core forecasting for nine months.",
    prompt: "Which build-vs-buy decision gives you the strongest long-term strategic position?",
    options: [
      {
        id: "a",
        label: "Buy/embed a battle-tested workflow engine via a thin internal adapter layer and keep your six engineers focused on forecasting accuracy.",
      },
      {
        id: "b",
        label: "Build a custom workflow engine from scratch so you never pay recurring SaaS licensing fees or risk vendor constraints.",
      },
      {
        id: "c",
        label: "Defer workflow automation for 18 months until you can hire a dedicated platform squad to build it in-house.",
      },
    ],
    feedback: {
      recommended:
        "Buy/embed a proven workflow engine behind a thin abstraction layer so engineers stay focused on your core forecasting moat while shipping automation inside the six-month window.",
      good:
        "Reserve scarce engineering talent for capabilities that create defensible customer value; isolate commodity dependencies behind clean interfaces to preserve exit optionality.",
      bad:
        "Building commodity infrastructure drains your core differentiator and usually exceeds initial estimates, while deferring 18 months surrenders enterprise deals to faster competitors.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Buy/embed behind a thin adapter layer",
          good:
            "Meets the six-month launch target, lowers maintenance burden, and keeps engineering R&D concentrated on your unique forecasting IP.",
          bad:
            "Introduces ongoing license cost and vendor roadmap dependency, requiring clear contract terms (data export, SLA, pricing caps) and an abstraction boundary.",
        },
        {
          optionId: "b",
          label: "Build from scratch in-house",
          good:
            "Yields complete UX control and eliminates third-party vendor fees once mature.",
          bad:
            "Diverts six engineers from core differentiation for 9+ months plus perpetual maintenance of retries, audit logs, security, and edge cases.",
        },
        {
          optionId: "c",
          label: "Defer for 18 months until hiring",
          good:
            "Avoids both vendor spend and immediate disruption to the forecasting roadmap.",
          bad:
            "Leaves a visible competitive gap during active enterprise sales cycles and risks losing accounts that require basic approval automation.",
        },
      ],
    },
  },
  {
    id: "cto-p1-06",
    role: "cto",
    theme: "leadership",
    format: "yes_no",
    context:
      "A high-visibility checkout redesign is three weeks behind schedule. The VP of Product asks you to pull your two Staff Engineers off their cross-org architecture, mentoring, and incident-review responsibilities and assign them full-time to write React and API feature tickets on the checkout squad until launch.",
    prompt:
      "Should you reassign both Staff Engineers to full-time feature delivery on that squad for the rest of the quarter?",
    feedback: {
      recommended:
        "No. Use Staff Engineers for a short, time-boxed unblock (e.g., 2–3 days to resolve a critical design or integration bottleneck), then protect their cross-org leverage and instead adjust scope or reassign delivery capacity.",
      good:
        "Staff Engineers multiply the output of 20–40 peers through architecture clarity, mentoring, and systemic fixes; treating them as emergency senior-IC labor hides planning failures and creates compounding org-wide drag.",
      bad:
        "Using your highest-leverage technical leaders to brute-force a late sprint erodes mentorship, stalls platform initiatives, burns out your strongest engineers, and teaches Product that slipping deadlines can always be rescued by raiding architecture.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Can temporarily accelerate a single launch if the team is genuinely missing an irreplaceable technical skill and the assignment is strictly time-boxed.",
          bad:
            "Destroys cross-org technical leadership, stalls reliability work, and fails to address why the checkout squad missed its original milestones (unclear scope, blocked APIs, or weak staffing).",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Protects high-leverage systemic work while forcing an honest trade-off discussion: cut non-essential scope, relax the date, or add targeted feature support with clear ownership.",
          bad:
            "Can look unsupportive in the short term unless you pair the refusal with a concrete unblock plan (e.g., a brief Staff architecture pairing session plus scope triage).",
        },
      ],
    },
  },
  {
    id: "cto-p1-07",
    role: "cto",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "Three months after launching an AI assistant included free inside your $49/month Pro plan, cloud inference and vector-DB spend jumped 340%. Your Finance team flags that power users now cost $82/month in infrastructure alone, eroding gross margin from 78% to 56%.",
    prompt:
      "List the concrete FinOps metrics and levers you would immediately put in place to restore healthy unit economics.",
    feedback: {
      recommended:
        "Instrument cost-per-tenant, cost-per-query, and gross margin by plan tier; then combine technical levers (prompt/response caching, model routing to smaller models for simple tasks, token limits) with commercial levers (tiered quotas or usage-based add-ons).",
      good:
        "Connecting granular infrastructure telemetry directly to pricing tiers lets Engineering and Finance co-own margin recovery without arbitrarily degrading the core product experience.",
      bad:
        "Reacting with blanket rate limits without measuring cost-per-workflow breaks high-value enterprise customers while failing to fix wasteful prompts or oversized model selection.",
    },
  },
  {
    id: "cto-p1-08",
    role: "cto",
    theme: "prioritization",
    format: "long_text",
    context:
      "You have 25 engineers and two competing Q2 mandates: (1) Sales has $1.4M in late-stage enterprise pipeline blocked on completing SOC 2 Type II readiness and SSO/audit logs, and (2) Product wants to ship a self-serve analytics redesign projected to lift SMB conversion by 4%. You cannot fully execute both inside one quarter.",
    prompt:
      "Explain how you would sequence and scope the Q2 roadmap, including what you say no to and what success criteria you agree on with the CEO and Sales.",
    feedback: {
      recommended:
        "Prioritize the SOC 2 Type II observation window, SSO, and immutable audit logs immediately because the audit clock is calendar-bound and gates $1.4M of concrete pipeline. Defer the full analytics redesign, or carve out a small 2-week discovery/experiment slice, while locking explicit pipeline conversion and audit-readiness milestones with the CEO.",
      good:
        "Recognizing calendar-gated compliance work (SOC 2 observation periods cannot be compressed at the end) alongside firm revenue blockers demonstrates disciplined executive prioritization and clear opportunity-cost framing.",
      bad:
        "Splitting the org 50/50 guarantees both initiatives slip—missing the SOC 2 audit window delays enterprise deals by two quarters while shipping a half-finished analytics UI fails to move SMB conversion.",
    },
  },
  {
    id: "cto-p1-09",
    role: "cto",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Your RFC (Request for Comments) architecture review process requires every technical proposal to sit open for 10 business days and receive sign-off from three Principal Engineers. Engineers now complain that small reversible changes take three weeks to start, so squads have begun skipping RFCs entirely.",
    prompt: "Which adjustment best balances architectural rigor with shipping velocity?",
    options: [
      {
        id: "a",
        label: "Adopt a tiered RFC model: fast lightweight notes for reversible decisions, full peer-reviewed RFCs only for high-blast-radius or one-way-door changes, with a 48-hour SLA.",
      },
      {
        id: "b",
        label: "Keep the mandatory 10-day three-Principal sign-off and add an enforcement gate in Jira so no ticket can move to In Progress without it.",
      },
      {
        id: "c",
        label: "Eliminate the RFC process altogether and rely solely on post-implementation pull request reviews to catch design flaws.",
      },
    ],
    feedback: {
      recommended:
        "Switch to a tiered RFC workflow anchored on reversibility and blast radius (two-way vs one-way doors) with a crisp 48-hour reviewer SLA.",
      good:
        "Proportionate governance restores trust in the process, focuses senior attention where mistakes are genuinely expensive, and keeps everyday reversible changes moving fast.",
      bad:
        "Hard Jira gates breed resentment and shadow workarounds, while dropping RFCs entirely shifts expensive architectural debates to the end of implementation when sunk costs are highest.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Tiered RFCs + 48-hour SLA",
          good:
            "Concentrates deep review on irreversible, cross-team, or data-model decisions while unblocking routine changes and keeping reviewers accountable to a fast turnaround.",
          bad:
            "Requires clear written heuristics for what qualifies as high-blast-radius so teams do not miscategorize risky changes as lightweight.",
        },
        {
          optionId: "b",
          label: "Strict Jira gate on existing 10-day rule",
          good:
            "Guarantees formal compliance on paper and makes sure Principals see every upcoming project.",
          bad:
            "Turns Principal Engineers into a severe organizational bottleneck, drives down ownership inside squads, and rewards ticket-splitting to dodge review.",
        },
        {
          optionId: "c",
          label: "Drop RFCs and rely on PR reviews",
          good:
            "Removes all upfront waiting time and empowers individual developers to start coding immediately.",
          bad:
            "Catches fundamental design mismatches, schema mistakes, and cross-team conflicts only after weeks of code have already been written.",
        },
      ],
    },
  },
  {
    id: "cto-p1-10",
    role: "cto",
    theme: "evaluation",
    format: "yes_no",
    context:
      "You are planning to sunset a 7-year-old legacy billing service after migrating customers to a new Stripe-backed engine. Engineering reports that 94% of monthly invoices now run on the new engine, and the remaining 6% are custom annual enterprise contracts with negotiated net-60 terms. Two engineers want to shut down the legacy service next Friday and handle the remaining 6% manually in spreadsheets.",
    prompt:
      "Based on those facts alone, should you approve shutting down the legacy billing service next Friday?",
    feedback: {
      recommended:
        "No. Hold the shutdown until you verify zero active traffic dependencies, complete a contract-by-contract migration or exception plan for the 6% enterprise accounts (which often carry disproportionate ARR), and run a read-only shadow period with rollback readiness.",
      good:
        "Evaluating sunset readiness by revenue weight, compliance/audit trails, and downstream integrations prevents catastrophic renewal errors on your largest accounts.",
      bad:
        "Moving regulated enterprise invoicing into ad-hoc spreadsheets introduces audit-trail failures, revenue-recognition errors, and high churn risk—all to save a few weeks of disciplined decommissioning.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Stops ongoing double-maintenance and licensing costs quickly if the remaining contracts are truly trivial and Finance already has an audited manual workflow.",
          bad:
            "6% of invoice count can easily represent 40–60% of ARR; spreadsheet billing breaks SOX/audit controls and increases delayed-payment and invoicing-error risk.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Protects enterprise revenue and financial audit integrity by finishing migration or designing a formal, audited transition path before decommissioning.",
          bad:
            "Extends dual-system upkeep temporarily, so you must set a hard target date, freeze new features on the legacy system, and track the remaining account count weekly.",
        },
      ],
    },
  },
  {
    id: "cto-p1-11",
    role: "cto",
    theme: "situational",
    format: "short_text",
    context:
      "Your primary cloud provider offers $250,000 in migration credits if you move off open-source PostgreSQL onto their proprietary serverless database, which relies on vendor-specific query APIs and IAM triggers. Your SaaS product is currently single-cloud, and two Fortune 500 prospects recently asked about future data-residency or sovereign-cloud deployment options.",
    prompt:
      "What decision criteria and contract/architecture safeguards would you weigh before accepting the $250,000 credits?",
    feedback: {
      recommended:
        "Compare the one-time $250k credit against projected Year 2–3 renewal pricing, migration/re-architecture labor, and lost sovereign-cloud deal value. Require standard PostgreSQL-compatible interfaces or a repository abstraction layer, negotiate post-credit rate caps, and document a realistic exit cost before committing.",
      good:
        "Evaluating total cost of ownership (TCO) and exit cost turns a shiny short-term discount into a rational strategic choice about lock-in versus velocity.",
      bad:
        "Accepting proprietary credits purely to shrink this year's cloud bill can strand core workloads behind non-portable APIs and block high-margin enterprise expansion later.",
    },
  },
  {
    id: "cto-p1-12",
    role: "cto",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Eight months ago you formed a 6-person Platform Engineering team to build an Internal Developer Platform (IDP) with golden-path service templates, automated previews, and self-service telemetry. Usage is stuck at 18% of product squads; teams say onboarding docs are sparse, templates do not match their real production edge cases, and the platform feels like an ivory tower.",
    prompt:
      "Diagnose why IDP adoption stalled and describe your 90-day turnaround plan to treat internal developers like real customers.",
    feedback: {
      recommended:
        "Diagnose the gap as a product-discovery failure: the platform team built in isolation instead of solving top friction points. Over 90 days, shift to a 'platform-as-a-product' model: shadow 3–4 squads to map their real lead-time bottlenecks, pick one high-pain golden path (e.g., 15-minute service bootstrap with observability and CI), co-develop it with a pilot squad, measure adoption and developer satisfaction (time-to-first-deploy, support tickets), and pause speculative features.",
      good:
        "Treating internal squads as voluntary customers—with clear metrics, fast feedback loops, and real-world embedding—creates organic pull instead of resentment-fueled mandates.",
      bad:
        "Mandating adoption of an incomplete platform frustrates product engineers, drives shadow tooling, and burns executive credibility while hiding why the golden paths failed to fit real workloads.",
    },
  },
  {
    id: "cto-p1-13",
    role: "cto",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your product needs an AI document-qa feature grounded in each customer's private, frequently updated policy PDFs. Accuracy, fast citation updates, and per-tenant data isolation matter far more than unique writing style. You have two ML-curious backend engineers and a 10-week launch window.",
    prompt: "Which strategic architecture bet fits both the problem and your team's current maturity?",
    options: [
      {
        id: "a",
        label: "Build a provider-agnostic RAG (Retrieval-Augmented Generation) pipeline with strict tenant-scoped retrieval, citation checks, and automated evals.",
      },
      {
        id: "b",
        label: "Fine-tune an open-weights 70B parameter model on all customer policy documents and host it on dedicated GPU clusters.",
      },
      {
        id: "c",
        label: "Hard-code every prompt directly to a single proprietary model's built-in file-upload assistant without building an evaluation harness.",
      },
    ],
    feedback: {
      recommended:
        "Build a thin, provider-agnostic RAG architecture with tenant-isolated retrieval, source citations, and an automated evaluation dataset.",
      good:
        "RAG naturally handles frequently changing private data, enforces strict tenant authorization at retrieval time, avoids massive fine-tuning ops cost, and preserves flexibility to swap underlying models as price/performance shifts.",
      bad:
        "Fine-tuning is wrong for dynamic factual recall and risks cross-tenant memorization, while un-evaluated single-vendor coupling leaves you blind to regressions and pricing shocks.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Provider-agnostic RAG + eval harness",
          good:
            "Updates knowledge immediately when PDFs change, isolates tenant data structurally, delivers auditable citations, and lets you swap LLMs safely using eval benchmarks.",
          bad:
            "Requires disciplined chunking, retrieval tuning, and permission filtering to avoid missing relevant passages or surfacing stale docs.",
        },
        {
          optionId: "b",
          label: "Fine-tune a 70B model on customer docs",
          good:
            "Can improve domain-specific tone, format adherence, or classification accuracy when knowledge is static and proprietary.",
          bad:
            "Poor fit for constantly changing documents, expensive GPU ops burden for two engineers, no native citations, and severe cross-tenant data-leakage risk.",
        },
        {
          optionId: "c",
          label: "Hard-coded single-vendor assistant, no evals",
          good:
            "Produces a quick prototype in days with minimal orchestration code.",
          bad:
            "High vendor lock-in, opaque retrieval behavior, weak auditability for enterprise buyers, and zero regression detection when prompts or vendor models change.",
        },
      ],
    },
  },
  {
    id: "cto-p1-14",
    role: "cto",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "Your company is acquiring a 12-person startup whose product has strong customer demand. Technical due diligence reveals shared static AWS root keys in Slack, no MFA enforcement for production databases, and zero SBOM or dependency scanning. The CEO asks to connect their production VPC directly to your core enterprise network on Day 1 after closing so sales can cross-sell immediately.",
    prompt:
      "Should you approve Day-1 direct VPC peering between the acquired startup's environment and your core production network?",
    feedback: {
      recommended:
        "No. Keep the environments strictly network-isolated on Day 1 and integrate only via explicit, authenticated API contracts until core security hygiene (MFA, IAM key rotation, least-privilege roles, vulnerability triage) is verified complete.",
      good:
        "Containment prevents an unvetted acquisition from becoming a lateral-movement entry point into your regulated enterprise environment while still enabling commercial cross-selling through safe API boundaries.",
      bad:
        "Granting trusted network peering before remediation immediately expands your blast radius, invalidates existing compliance assurances, and puts your entire customer base at risk of breach.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Saves a few days of API gateway setup if both environments already met identical zero-trust security standards—which is not the case here.",
          bad:
            "Exposes your core production database and enterprise tenants to compromised static credentials, failing M&A integration risk controls and potentially triggering cyber-insurance exclusions.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Contains blast radius immediately, preserves SOC 2 / enterprise trust posture, and lets you execute a clean 30–60 day security remediation checklist before deeper integration.",
          bad:
            "Requires clear executive communication and a lightweight API integration path so Sales understands cross-sell stays on track without risky network shortcuts.",
        },
      ],
    },
  },
  {
    id: "cto-p1-15",
    role: "cto",
    theme: "decision_making",
    format: "short_text",
    context:
      "Enterprise customers are requesting a 99.99% uptime SLA and regional disaster recovery with a 30-minute RTO (Recovery Time Objective) and 5-minute RPO (Recovery Point Objective). Engineering estimates active-active multi-region writes will cost $900k/year plus 4 engineers, while warm active-passive failover with continuous cross-region DB replication costs $180k/year.",
    prompt:
      "Which option do you recommend, and what operational test is mandatory before signing the enterprise SLA?",
    feedback: {
      recommended:
        "Choose warm active-passive failover because it meets the 30-minute RTO and 5-minute RPO at one-fifth the cost and avoids distributed write-conflict complexity. Before signing the SLA, run a live scheduled failover and failback game day—measuring actual recovery time end-to-end including DNS, secrets, queues, and application startup.",
      good:
        "Matching architecture complexity strictly to stated RTO/RPO targets prevents massive over-engineering, while an untested DR plan is effectively fiction.",
      bad:
        "Defaulting to active-active wastes $720k/year and multiplies failure modes, whereas signing an SLA without rehearsing real failover almost guarantees breaching it during an actual outage.",
    },
  },
  {
    id: "cto-p1-16",
    role: "cto",
    theme: "leadership",
    format: "long_text",
    context:
      "Over the past six months, an abrupt reorg and two high-profile production outages triggered 22% regrettable attrition among senior engineers. In anonymous surveys, teams cite unclear strategy, constantly shifting priorities, and a sense that raising technical risks gets punished as 'being slow.'",
    prompt:
      "Lay out a 90-day leadership plan to rebuild psychological safety, retain key engineers, and restore technical credibility.",
    feedback: {
      recommended:
        "First, listen directly through structured 1:1 skip-level conversations and publicly own leadership's role in the churn and priority whiplash. Second, stabilize execution by publishing a single clear 2-quarter engineering narrative, freezing mid-quarter thrash, and protecting a dedicated reliability allocation. Third, rebuild psychological safety through blameless postmortems with tracked action items, visible recognition for engineers who surface risks early, and clear growth/compensation conversations with top flight-risk seniors.",
      good:
        "Culture recovers through consistent executive behavior under pressure—predictability, honest ownership, and rewarding candor—not slogans or morale events.",
      bad:
        "Responding with pizza parties, generic surveys, or pushing harder on deadlines confirms engineers' cynicism and accelerates the next wave of senior departures.",
    },
  },
  {
    id: "cto-p1-17",
    role: "cto",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Heading into annual budgeting for a 60-engineer B2B SaaS company at $25M ARR, you have major customer churn linked to recurring latency spikes, an uncompleted enterprise security audit, and strong competitive pressure to launch two new product modules. Your current split is 90% new features, 8% reliability/debt, and 2% security.",
    prompt: "Which annual engineering capacity allocation best reflects a balanced growth-and-resilience strategy?",
    options: [
      {
        id: "a",
        label: "Rebalance to roughly 60% product R&D, 25% platform/reliability/debt, and 15% security/compliance, reviewed quarterly against SLO and churn metrics.",
      },
      {
        id: "b",
        label: "Maintain 90% new features until ARR hits $50M, because security and reliability can be staffed reactively after winning market share.",
      },
      {
        id: "c",
        label: "Freeze all new product feature work for the entire year and put 100% of engineering on infrastructure rewrites and security certifications.",
      },
    ],
    feedback: {
      recommended:
        "Adopt a balanced portfolio allocation (roughly 60% product R&D, 25% platform/reliability/debt, 15% security/compliance) and revisit it quarterly using churn, incident, and pipeline metrics.",
      good:
        "Explicit capacity buckets prevent urgent sales requests from starving foundational work while keeping strong forward momentum on differentiated product revenue.",
      bad:
        "90% feature allocation accelerates churn and blocks enterprise deals, whereas a full-year feature freeze surrenders market momentum and alienates customers waiting for innovation.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Balanced ~60 / 25 / 15 split",
          good:
            "Directly addresses active churn and compliance blockers while preserving the majority of capacity for revenue-generating product launches.",
          bad:
            "Requires clear executive buy-in and discipline to prevent 'temporary' feature exceptions from quietly eroding the 40% resilience bucket.",
        },
        {
          optionId: "b",
          label: "Stay at 90% new features",
          good:
            "Maximizes short-term demo velocity and new module announcements.",
          bad:
            "Compounds technical debt, sustains outage-driven churn, and risks losing major enterprise renewals or failing security questionnaires.",
        },
        {
          optionId: "c",
          label: "100% feature freeze for one year",
          good:
            "Clears reliability and compliance backlog aggressively with zero product distraction.",
          bad:
            "Stalls net-new revenue and competitive parity for 12 months, often causing sales attrition and executive loss of trust in Engineering.",
        },
      ],
    },
  },
  {
    id: "cto-p1-18",
    role: "cto",
    theme: "prioritization",
    format: "yes_no",
    context:
      "During a company-wide hiring freeze, four VPs (Sales, Marketing, Customer Success, and Product) each lobby your engineers directly for urgent 'two-week quick wins' outside the committed quarterly roadmap. Your engineering managers report squads are losing 35% of sprint capacity to unplanned context switching.",
    prompt:
      "Should you enforce a single executive intake gate requiring all cross-functional urgent requests to be explicitly traded against committed roadmap items?",
    feedback: {
      recommended:
        "Yes. Funnel all unplanned work through one transparent intake mechanism where any new 'urgent' request requires explicitly naming what committed work pauses or slips, signed off at the leadership level.",
      good:
        "Making opportunity cost visible stops quiet back-channel thrash, protects squad focus, and aligns VPs around true company priorities rather than whoever shouts loudest.",
      bad:
        "Allowing direct side-door escalations destroys predictability, burns out managers and engineers, and guarantees that the highest-value committed bets slip every quarter.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Restores sprint predictability, cuts context-switching waste, and forces healthy peer-level trade-off conversations among VPs.",
          bad:
            "Requires reserving a fast-track exception policy for genuine severity-1 production outages or active security incidents so emergencies never wait for a roadmap meeting.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Keeps individual VPs temporarily satisfied when their ad-hoc requests get picked up informally.",
          bad:
            "Turns Engineering into an interrupt-driven ticket factory, obscures real capacity limits, and steadily erodes trust when flagship quarterly commitments miss.",
        },
      ],
    },
  },
  {
    id: "cto-p1-19",
    role: "cto",
    theme: "trade_off",
    format: "short_text",
    context:
      "A major industry trade show is six weeks away, and your CEO wants a live beta of a new collaborative dashboard. Your backend lead estimates the clean scalable architecture takes 14 weeks, while a pragmatic shortcut (single-node state with a hard cap of 500 concurrent demo accounts) can ship in 4 weeks—with a known refactor cost afterward.",
    prompt:
      "State the exact conditions and guardrails under which you would approve taking that 4-week shortcut.",
    feedback: {
      recommended:
        "Approve the shortcut only as deliberate, time-boxed technical debt: isolate it behind a feature flag and clean module boundary, limit access to opt-in beta cohorts within the 500-account cap, instrument load/error alerts, and pre-schedule the remediation sprint immediately after the trade show (with CEO sign-off that launch scale waits for the refactor).",
      good:
        "Consciously trading short-term purity for a real market window is good CTO judgment—as long as the blast radius is bounded and the repayment plan is explicit and funded.",
      bad:
        "Accepting an uncontained shortcut without feature flags, capacity caps, or committed cleanup time silently turns a demo prototype into fragile production infrastructure.",
    },
  },
  {
    id: "cto-p1-20",
    role: "cto",
    theme: "evaluation",
    format: "long_text",
    context:
      "Your board asks for 'objective metrics proving engineering productivity improved by 30%' after investing in AI coding assistants and CI/CD automation. A board advisor suggests tracking individual lines of code written, commits per developer, and story points closed per sprint.",
    prompt:
      "Critique the advisor's proposed metrics and design a balanced CTO-level measurement framework you would report to the board instead.",
    feedback: {
      recommended:
        "Reject individual LOC, commit counts, and story points because they measure raw activity rather than customer outcomes and are trivially gamed (Goodhart's Law), especially with AI code generation inflating LOC. Instead, report a balanced portfolio combining delivery flow and reliability (DORA: deployment frequency, lead time for changes, change failure rate, MTTR), developer experience/friction (SPACE-inspired periodic pulse surveys, PR review wait time, CI queue time), and business-level outcomes (roadmap predictability, gross margin/cloud unit cost, and incident-free enterprise availability).",
      good:
        "Pairing flow, stability, developer satisfaction, and business outcomes prevents metric gaming and shows executives genuine value creation rather than busyness.",
      bad:
        "Tracking individual output metrics destroys psychological safety, incentivizes bloated PRs and inflated story points, and produces misleading 'productivity gains' while customer quality deteriorates.",
    },
  },
  {
    id: "cto-p1-21",
    role: "cto",
    theme: "situational",
    format: "single_choice",
    context:
      "Your largest customer ($2M ARR, 18% of total revenue) threatens to churn unless you build a bespoke approval workflow that contradicts your core product model and benefits no other customer. Supporting it as a forked codebase would permanently consume two engineers.",
    prompt: "Which executive response best balances revenue retention with long-term product scalability?",
    options: [
      {
        id: "a",
        label: "Decline a permanent codebase fork; instead propose a configurable extension hook/API (plus partner/services help) that satisfies their workflow without breaking multi-tenant architecture.",
      },
      {
        id: "b",
        label: "Quietly maintain a dedicated customer fork on a separate deployment branch so you guarantee their renewal this quarter.",
      },
      {
        id: "c",
        label: "Reject the request flatly without offering an alternative workaround, telling the customer to adapt to your standard roadmap.",
      },
    ],
    feedback: {
      recommended:
        "Refuse a permanent codebase fork, and co-design a reusable extension point (webhook, API, or configurable rule engine) that solves the customer's business need while keeping one maintainable product core.",
      good:
        "Turning bespoke demands into clean platform extensibility protects multi-tenant velocity while keeping an anchor customer genuinely supported.",
      bad:
        "Code forks create compounding upgrade and security liabilities that paralyze engineering, while a flat refusal risks losing 18% of ARR when an extensible middle ground exists.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Configurable extension hook / API instead of fork",
          good:
            "Protects single-codebase maintainability, retains the $2M account, and creates reusable extensibility for future enterprise deals.",
          bad:
            "May require temporary executive engagement and solutions-engineering help to bridge the customer's custom integration cleanly.",
        },
        {
          optionId: "b",
          label: "Dedicated customer fork branch",
          good:
            "Solves the immediate renewal panic with minimal negotiation.",
          bad:
            "Permanently taxes upgrades, security patches, and onboarding; soon other big accounts demand their own forks and R&D grinds to a halt.",
        },
        {
          optionId: "c",
          label: "Flat refusal with no workaround",
          good:
            "Preserves pure product focus and saves short-term engineering effort.",
          bad:
            "High probability of losing 18% of ARR in one renewal cycle, damaging board confidence and net revenue retention.",
        },
      ],
    },
  },
  {
    id: "cto-p1-22",
    role: "cto",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Your company runs 18 services sharing one central PostgreSQL database. Every week, two squads break each other's production queries by running uncoordinated ALTER TABLE migrations on shared tables like `accounts` and `orders`. Engineering leads ask whether establishing explicit table-level data ownership and contract-based API/event boundaries should take precedence over adding more cross-team migration meetings.",
    prompt:
      "Should you prioritize explicit schema ownership and API/event boundaries over adding more cross-team migration review meetings?",
    feedback: {
      recommended:
        "Yes. Define a single owning squad per table/domain, prohibit direct cross-domain writes (and phase out cross-domain reads via versioned APIs or events), and enforce backward-compatible expand-and-contract migrations in CI.",
      good:
        "Architectural boundaries scale reliably as team count grows, whereas weekly coordination meetings only slow everyone down without eliminating coupling.",
      bad:
        "Relying on meetings to babysit a shared mutable schema leaves teams permanently coupled, creates hidden breaking changes, and turns every release into a negotiation.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Establishes clear accountability, eliminates surprise schema breakage, and lets squads deploy independently using automated backward-compatibility checks.",
          bad:
            "Takes staged execution—start with CODEOWNERS, read/write ownership maps, and expand-and-contract lint rules before attempting any physical DB split.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Can temporarily reduce surprises for a very small team if paired with an automated schema-diff step.",
          bad:
            "Scales terribly beyond 3–4 squads, adds recurring calendar drag, and does nothing to stop tight data coupling across unrelated features.",
        },
      ],
    },
  },
  {
    id: "cto-p1-23",
    role: "cto",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your analytics stack mixes manual CSV exports, fragile nightly cron scripts pulling from production read replicas, and duplicated SQL definitions inside three different BI dashboards. Executives now complain that finance ARR numbers do not match product ARR numbers during board meetings.",
    prompt:
      "In 2–3 sentences, describe the pragmatic target data architecture and governance step that fixes both reliability and metric trust.",
    feedback: {
      recommended:
        "Decouple analytics from production using automated ELT ingestion into a single cloud data warehouse with version-controlled transformations (e.g., dbt), data-quality tests, and a single governed semantic layer defining core metrics like ARR. Start with the 5–10 board-critical metrics first rather than boiling the ocean.",
      good:
        "Centralizing transformation logic under version control and automated testing eliminates competing spreadsheet truths while protecting transactional database performance.",
      bad:
        "Jumping straight to complex real-time streaming or massive lakehouse infrastructure wastes months without solving the actual root cause: inconsistent metric definitions and untested pipelines.",
    },
  },
  {
    id: "cto-p1-24",
    role: "cto",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Your flagship web and backend applications pull in over 1,400 transitive open-source packages across npm, Python, and container base images. A recent critical vulnerability in an unmaintained transitive package took your team four days just to determine whether any production service was exposed. Large enterprise prospects now demand software supply-chain assurances in security reviews.",
    prompt:
      "Design a proportional software supply-chain security program covering visibility, build integrity, dependency hygiene, and incident response speed.",
    feedback: {
      recommended:
        "Automate SBOM generation on every release so you can answer 'are we exposed?' in minutes instead of days. Enforce lockfiles, pinned/verified base images, dependency vulnerability and license scanning in CI (blocking critical exploitable CVEs), and automated update PRs with smoke tests. Harden build integrity with least-privilege CI tokens, signed artifacts/attestations, and branch protections requiring peer review. Define a severity-based SLA for patching and a lightweight exception workflow for unmaintained packages.",
      good:
        "Combining accurate inventory, automated hygiene, and build-pipeline hardening dramatically reduces mean time to detect and patch without burying engineers in noisy false-positive alerts.",
      bad:
        "Dumping thousands of un-triaged scanner warnings onto teams without exploitability context or SBOM inventory creates alert fatigue and leaves real critical exposures unaddressed.",
    },
  },
  {
    id: "cto-p1-25",
    role: "cto",
    theme: "decision_making",
    format: "single_choice",
    context:
      "After acquiring two smaller competitors, your combined org now runs three different primary backend languages (TypeScript, Python, Go), two cloud providers, and three CI/CD platforms. Engineers cannot easily rotate between teams, and security tooling costs are tripled.",
    prompt: "Which post-merger tech standardization approach maximizes long-term leverage without stalling business momentum?",
    options: [
      {
        id: "a",
        label: "Standardize immediately on shared security, observability, and CI/CD foundations ('paved road'), while converging application languages gradually through new services and attrition-driven migrations.",
      },
      {
        id: "b",
        label: "Mandate rewriting both acquired products into your primary language within 12 months so the entire company runs a single stack.",
      },
      {
        id: "c",
        label: "Leave all three stacks, clouds, and CI/CD pipelines permanently independent to keep each acquired team completely autonomous.",
      },
    ],
    feedback: {
      recommended:
        "Standardize shared horizontal platforms (IAM/security, observability, CI/CD) first to capture immediate cost and risk wins, while sunsetting legacy application languages opportunistically over time rather than via risky big-bang rewrites.",
      good:
        "Converging the operational layer quickly removes duplicated security blind spots and tooling spend while keeping customer-facing roadmaps intact and respecting acquired engineering talent.",
      bad:
        "Big-bang rewrites stall revenue synergies and trigger mass attrition of acquired experts, whereas permanent fragmentation triples ops overhead and prevents cross-team mobility.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Standardize horizontal foundations, converge apps gradually",
          good:
            "Captures rapid security, compliance, and DevOps efficiency while letting teams keep shipping product value and avoiding destructive rewrite risk.",
          bad:
            "Leaves temporary polyglot complexity across core services, requiring clear default choices for all greenfield work so sprawl stops growing.",
        },
        {
          optionId: "b",
          label: "12-month full rewrite of acquired products",
          good:
            "Promises a clean uniform codebase once finished.",
          bad:
            "Halts roadmap delivery for a year or more, frequently blows budget, introduces regressions in mature customer flows, and drives key acquired engineers to quit.",
        },
        {
          optionId: "c",
          label: "Permanent stack, cloud, and CI/CD independence",
          good:
            "Minimizes short-term integration friction and preserves team morale initially.",
          bad:
            "Locks in tripled tooling costs, inconsistent security postures, fractured on-call rotations, and zero engineering mobility across the merged company.",
        },
      ],
    },
  },
  {
    id: "cto-p1-26",
    role: "cto",
    theme: "leadership",
    format: "yes_no",
    context:
      "You inherited a VP of Engineering who is charismatic with the board and CEO, but over the past three quarters has missed every major roadmap commitment, avoided giving candid feedback to underperforming managers, and let two strong Directors quit due to lack of empowerment. You have already given clear written coaching expectations and a 90-day improvement plan with no measurable turnaround.",
    prompt:
      "Should you proceed with transitioning this VP of Engineering out of the role despite their strong rapport with the board?",
    feedback: {
      recommended:
        "Yes. Align privately with the CEO first using objective evidence (missed commitments, regrettable Director attrition, coaching timeline, and transition plan), then make the leadership change decisively and respectfully.",
      good:
        "Leaving an ineffective senior leader in place compounds organizational damage far faster than the temporary discomfort of a board-visible executive transition.",
      bad:
        "Tolerating sustained underperformance at the VP level signals to every high performer that standards do not apply equally, accelerating top-talent attrition and eroding your own credibility as CTO.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Protects engineering execution, signals clear leadership standards, and restores empowerment to strong managers who are carrying the load.",
          bad:
            "Requires careful succession planning (interim coverage, honest CEO/board briefing, and dignified exit terms) to avoid destabilizing squads during the handoff.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Avoids short-term awkwardness with the CEO and board members who enjoy working with the VP.",
          bad:
            "Allows execution misses and senior attrition to compound for another 2–4 quarters, ultimately forcing the same hard decision under far worse business conditions.",
        },
      ],
    },
  },
];
