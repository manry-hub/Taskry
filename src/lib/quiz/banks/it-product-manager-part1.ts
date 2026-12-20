import type { QuizQuestion } from "@/types/quiz";

export const IT_PRODUCT_MANAGER_PART1: QuizQuestion[] = [
  {
    id: "pm-p1-01",
    role: "it_product_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "Three days into a two-week sprint, an enterprise sales director escalates a deal worth $180K ARR. The prospect refuses to sign unless your team ships a custom SAML group-mapping option within 10 business days, which would displace a committed onboarding fix.",
    prompt: "How do you handle the escalation?",
    options: [
      {
        id: "a",
        label:
          "Pull the onboarding fix immediately and commit the squad to building the custom SAML option before quarter close.",
      },
      {
        id: "b",
        label:
          "Reject the request outright because mid-sprint scope changes violate the team's planning agreement.",
      },
      {
        id: "c",
        label:
          "Verify with the prospect whether a manual/API workaround bridges closing, estimate the reusable version with engineering, and align the trade-off with leadership before changing sprint scope.",
      },
    ],
    feedback: {
      recommended:
        "Option C: validate the real urgency and workaround path with the buyer, scope a reusable solution rather than a one-off, and force an explicit trade-off decision with leadership.",
      good:
        "Separating genuine deal-blockers from negotiation leverage protects both roadmap integrity and revenue while keeping sprint commitments transparent.",
      bad:
        "Reacting reflexively to single-deal escalations turns the roadmap into a feature factory and erodes trust with engineering and existing customers waiting on core fixes.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Immediately displace the sprint for the custom build",
          good: "Shows responsiveness to sales urgency and quarter-end revenue targets.",
          bad: "Bypasses validation, creates bespoke maintenance debt, and slips a committed fix affecting all new users.",
        },
        {
          optionId: "b",
          label: "Reject the request strictly on process grounds",
          good: "Protects current sprint focus and shields engineers from mid-sprint churn.",
          bad: "Risks losing a meaningful enterprise deal without even testing if a low-effort bridge satisfies the buyer.",
        },
        {
          optionId: "c",
          label: "Validate workaround, scope reusable path, align trade-off",
          good: "Balances commercial reality with product discipline and surfaces the true opportunity cost.",
          bad: "Requires rapid coordination across sales, engineering, and leadership within 24 hours.",
        },
      ],
    },
  },
  {
    id: "pm-p1-02",
    role: "it_product_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "After an onboarding redesign, Day-1 activation dropped from 41% to 29%. A designer suggests shipping an interactive tooltip tour overlay this week to point new users toward the primary workspace creation button.",
    prompt:
      "Would you ship the tooltip tour as the primary response to the activation drop?",
    feedback: {
      recommended:
        "No. Before layering explanatory UI onto a broken flow, inspect step-level funnel drop-off, session replays, and the exact delta between the old and new onboarding paths.",
      good:
        "Diagnosing whether the drop stems from friction, missing defaults, a broken validation rule, or changed expectations fixes the root cause instead of papering over confusion.",
      bad:
        "Adding tooltips to cover an unexplained regression often increases cognitive load, trains users to dismiss prompts, and delays fixing the real blocker.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — ship the tooltip tour now to recover activation",
          good: "Fast to implement and might slightly lift discovery if the button is merely hidden.",
          bad: "Treats a symptom without confirming the cause; users often close tours immediately and still abandon the flow.",
        },
        {
          optionId: "no",
          label: "No — diagnose step-level funnel data and session replays first",
          good: "Pinpoints the exact step causing the 12-point drop so the fix removes friction rather than explaining it.",
          bad: "Delays an immediate visible patch by a day or two while the team investigates.",
        },
      ],
    },
  },
  {
    id: "pm-p1-03",
    role: "it_product_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your SaaS product started as a self-serve tool for small teams, but 45% of new ARR now comes from mid-market and enterprise accounts. Self-serve users complain the interface is getting bloated, while enterprise buyers stall over missing audit logs and granular permissions.",
    prompt:
      "In 2–3 sentences, outline how you would keep both segments coherent without splitting into two separate products.",
    feedback: {
      recommended:
        "Keep a single core data model and clean default workflow for self-serve users, while progressively disclosing enterprise controls (SSO, RBAC, audit logs) inside dedicated admin/settings tiers and packaging them by plan. Anchor roadmap allocation explicitly to target segment weights so neither cohort silently crowds out the other.",
      good:
        "Progressive disclosure paired with deliberate capacity allocation protects self-serve activation while unlocking enterprise governance on one maintainable platform.",
      bad:
        "Forking into two codebases doubles maintenance cost, while dumping enterprise settings into the primary workspace destroys the fast time-to-value that drives PLG growth.",
    },
  },
  {
    id: "pm-p1-04",
    role: "it_product_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Leadership wants to launch an LLM-powered ticket triage assistant next month that automatically classifies incoming customer issues, suggests priority levels, and drafts initial replies for support agents.",
    prompt:
      "Describe the validation plan, guardrail metrics, and staged rollout strategy you would require before enabling automatic replies or routing in production.",
    feedback: {
      recommended:
        "Start in shadow mode (offline/silent predictions) against a labeled golden dataset of historical tickets to measure precision/recall by category, hallucination rate, and PII leakage. Graduate to human-in-the-loop agent assist (suggestions only, one-click accept/edit/reject) with telemetry on edit distance and override rate, then pilot auto-triage on low-risk categories only before broadening. Define automatic kill switches and escalation thresholds for wrong-priority routing or policy violations.",
      good:
        "Staging from shadow mode to human-in-the-loop drafts to bounded automation lets the team measure real error costs before exposing customers to autonomous mistakes.",
      bad:
        "Shipping autonomous AI replies straight to production based on ad-hoc demo prompts risks silent misrouting, fabricated SLA promises, and brand damage.",
    },
  },
  {
    id: "pm-p1-05",
    role: "it_product_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Three days into a checkout experiment designed to run for 14 days (minimum 12,000 sessions per variant), your dashboard shows Variant B ahead by +4.2% conversion with p = 0.04 on 2,900 sessions per arm. Marketing asks to declare a winner early and roll it out before the weekend.",
    prompt: "What decision do you make?",
    options: [
      {
        id: "a",
        label:
          "Roll out Variant B immediately since p < 0.05 already proves statistical significance.",
      },
      {
        id: "b",
        label:
          "Keep the experiment running until it reaches the pre-calculated sample size and spans at least two full weekly cycles.",
      },
      {
        id: "c",
        label:
          "Increase traffic allocation to 90/10 in favor of Variant B while keeping the test technically open for another week.",
      },
    ],
    feedback: {
      recommended:
        "Option B: avoid the peeking problem and respect the pre-registered sample size and weekly seasonality before calling the test.",
      good:
        "Disciplined experiment stopping prevents false positives, novelty-effect bias, and weekday/weekend distortion from locking in a suboptimal checkout flow.",
      bad:
        "Stopping early when p crosses 0.05 inflates false-positive rates dramatically and often measures temporary novelty or weekend-less traffic mixes.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Declare Variant B the winner on day 3",
          good: "Captures a potential gain slightly sooner if the effect turns out to be real.",
          bad: "Classic peeking fallacy: early p-values fluctuate wildly and exaggerate effect sizes, risking a regression.",
        },
        {
          optionId: "b",
          label: "Run to full pre-set sample size and weekly cycle",
          good: "Produces a trustworthy estimate that accounts for weekday/weekend behavior and novelty decay.",
          bad: "Delays potential rollout by 11 days despite stakeholder eagerness.",
        },
        {
          optionId: "c",
          label: "Shift traffic to 90/10 mid-test",
          good: "Reduces exposure if Variant A truly lags.",
          bad: "Starves the control arm, alters sample ratios, and breaks statistical validity without an adaptive bandit design.",
        },
      ],
    },
  },
  {
    id: "pm-p1-06",
    role: "it_product_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "During a quarterly executive review, the CEO proposes adding a gamified team leaderboard directly to the main analytics dashboard because a competitor showcased one on LinkedIn. You have zero customer requests for it, and the team is already over capacity.",
    prompt:
      "Would you agree to put the leaderboard on the Q3 delivery roadmap during the meeting to keep executive alignment smooth?",
    feedback: {
      recommended:
        "No. Acknowledge the strategic intent behind the idea (engagement/virality), ask what business outcome it targets, and commit to a quick discovery check with trade-off options rather than promising delivery capacity unvalidated.",
      good:
        "Holding the line diplomatically preserves credibility with both executives and engineers while redirecting energy toward measurable outcomes.",
      bad:
        "Rubber-stamping unvalidated HiPPO features drains squad focus, encourages more drive-by roadmap mandates, and forces awkward cancellations later.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — add it to Q3 delivery now to maintain goodwill",
          good: "Avoids short-term tension inside the executive meeting.",
          bad: "Commits real engineering capacity to an unvalidated idea and signals that stakeholder status overrides user evidence.",
        },
        {
          optionId: "no",
          label: "No — acknowledge the goal and propose lightweight discovery first",
          good: "Protects delivery focus, respects the CEO's intent, and turns a feature directive into a testable hypothesis.",
          bad: "Requires confident, respectful pushback in a high-stakes room.",
        },
      ],
    },
  },
  {
    id: "pm-p1-07",
    role: "it_product_manager",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "Your 10-person cross-functional squad is pressured to ship five features this quarter. Engineers argue that spending time on prototypes and user interviews slows down coding, yet two of the last four launches saw under 5% adoption.",
    prompt:
      "In 2–3 sentences, explain how you would structure ongoing discovery alongside delivery without stalling sprint throughput.",
    feedback: {
      recommended:
        "Carve out a lightweight continuous-discovery cadence (e.g., 2–3 user conversations and one clickable prototype test per week) led by the PM, designer, and one rotating engineer—running one to two sprints ahead of delivery. Frame discovery explicitly as waste prevention, citing the two low-adoption launches as the real throughput cost.",
      good:
        "Right-sizing discovery ahead of delivery keeps engineering velocity high while sharply reducing the chance of shipping features nobody uses.",
      bad:
        "Skipping discovery to maximize story points produces busy squads building unused code, while heavy upfront research phases starve delivery momentum.",
    },
  },
  {
    id: "pm-p1-08",
    role: "it_product_manager",
    theme: "prioritization",
    format: "long_text",
    context:
      "For Q3 you can fund only one major track immediately and defer the other two by 6 weeks: (1) a SOC 2 evidence-export requirement needed before a $420K renewal cohort in 8 weeks, (2) a self-serve onboarding improvement with the highest RICE score (+$18K MRR projected), and (3) a public webhook API that unlocks three mid-market partners next quarter.",
    prompt:
      "Walk through how you would compare these three bets using Cost of Delay alongside RICE, state your recommended sequence, and explain how you would justify it to the team advocating for the highest RICE item.",
    feedback: {
      recommended:
        "Sequence (1) SOC 2 export first because its Cost of Delay is non-linear with a hard 8-week deadline protecting $420K of existing revenue; (2) onboarding next to compound steady self-serve MRR growth as soon as the deadline risk is retired; (3) public webhook API third, while publishing its OpenAPI spec early so partners can prepare. Explain to RICE advocates that RICE assumes roughly linear value over time and misses hard cliff dates and downside churn risk.",
      good:
        "Pairing Cost of Delay urgency profiles with RICE exposes cliff deadlines that static reach/impact formulas underestimate.",
      bad:
        "Picking purely by highest RICE score ignores catastrophic renewal deadlines, while picking purely by loudest partner misses compounding self-serve growth.",
    },
  },
  {
    id: "pm-p1-09",
    role: "it_product_manager",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Finance wants to retire your legacy flat-rate 'Unlimited Team' plan ($199/mo) in favor of seat-based pricing ($29/seat/mo). About 240 loyal early customers are still on the legacy plan; half of them run 20+ seats and would see bills jump 3x overnight.",
    prompt: "Which migration approach makes the best long-term trade-off?",
    options: [
      {
        id: "a",
        label:
          "Force-migrate all 240 accounts to the new seat-based rate on the next billing cycle to capture maximum immediate ARR.",
      },
      {
        id: "b",
        label:
          "Grandfather legacy accounts indefinitely with no migration path, even as new features ship.",
      },
      {
        id: "c",
        label:
          "Give 90+ days' notice, offer a time-bound transition discount or capped step-up for high-seat legacy accounts, and gate net-new platform capabilities to the new pricing tiers.",
      },
    ],
    feedback: {
      recommended:
        "Option C: protect brand trust and prevent shock churn with advance notice and stepped incentives, while ensuring pricing converges naturally as accounts adopt new value.",
      good:
        "Balancing revenue modernization with customer fairness keeps expansion healthy and prevents loud backlash from your earliest advocates.",
      bad:
        "Sudden 3x price hikes trigger churn and public resentment, whereas permanent grandfathering creates billing complexity and leaves major revenue trapped forever.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Force-migrate everyone next billing cycle",
          good: "Simplifies billing plans quickly and maximizes short-term price uplift.",
          bad: "A 3x surprise hike alienates early champions, spikes involuntary/angry churn, and hurts reviews.",
        },
        {
          optionId: "b",
          label: "Grandfather forever with all new features",
          good: "Eliminates immediate migration friction and protects customer sentiment.",
          bad: "Perpetuates unfair price dispersion, bloats billing logic, and forfeits long-term expansion ARR.",
        },
        {
          optionId: "c",
          label: "Advance notice, stepped transition, new features on new tiers",
          good: "Gives customers predictability and choice while moving the customer base steadily onto sustainable pricing.",
          bad: "Requires tighter coordination between billing, CS, and product packaging for 6–12 months.",
        },
      ],
    },
  },
  {
    id: "pm-p1-10",
    role: "it_product_manager",
    theme: "evaluation",
    format: "yes_no",
    context:
      "Your team launched a weekly summary email digest aimed at improving 30-day retention. Two weeks post-launch, open rates are 48%, and a stakeholder proposes marking the retention OKR complete in the quarterly readout.",
    prompt:
      "Would you mark the feature's retention objective as achieved based on the 48% open rate?",
    feedback: {
      recommended:
        "No. Email open rate is a top-of-funnel engagement proxy (and inflated by automated mail privacy pre-fetching). Measure click-through into core workflows, Day-30 cohort retention versus a holdout group, and unsubscribe rates before declaring success.",
      good:
        "Tying launch evaluation to the actual outcome metric prevents celebrating vanity numbers that never move retention or revenue.",
      bad:
        "Calling victory on email opens hides whether users actually return to the product, gain value, or just skim subjects before churning.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — 48% open rate proves the digest is working",
          good: "Provides an early positive signal that subject lines and delivery are healthy.",
          bad: "Confuses a noisy vanity metric with actual behavioral retention and can even overcount due to pixel pre-loading.",
        },
        {
          optionId: "no",
          label: "No — wait for click-through and cohort retention vs. holdout",
          good: "Validates real product return and confirms the OKR actually moved for the right reason.",
          bad: "Requires patience (at least one full 30-day window) before closing the loop.",
        },
      ],
    },
  },
  {
    id: "pm-p1-11",
    role: "it_product_manager",
    theme: "situational",
    format: "short_text",
    context:
      "Two days before a publicly promoted customer webinar, engineering discovers a data-sync race condition in the headline feature. Shipping as-is risks duplicating records for active teams, and a reliable fix takes at least five more days.",
    prompt:
      "In 2–3 sentences, describe how you would handle internal alignment, the webinar, and external launch communications.",
    feedback: {
      recommended:
        "Hold the GA rollout immediately to protect data integrity, then align marketing, sales, and support on the exact revised ETA within the hour. Keep the webinar focused on a live preview/beta walkthrough of the workflow using a safe demo environment, clearly labeling general availability as shifted by one week and offering priority early-access enrollment once the fix passes verification.",
      good:
        "Transparently separating the educational story from buggy production release preserves trust with customers and saves marketing from an empty cancellation.",
      bad:
        "Shipping a known record-duplication bug to meet a webinar date destroys customer trust and floods support, while going dark breeds rumors.",
    },
  },
  {
    id: "pm-p1-12",
    role: "it_product_manager",
    theme: "problem_solving",
    format: "long_text",
    context:
      "You inherit a messy feedback backlog: 420 Intercom conversations, 90 NPS verbatims, and 35 lost-deal notes from the past quarter. Different teams quote conflicting anecdotes—sales says 'missing Salesforce sync,' support says 'confusing exports,' and leadership points to a single vocal churned customer.",
    prompt:
      "Explain the synthesis workflow you would run to turn those raw sources into a defensible set of 3–5 prioritized problem themes.",
    feedback: {
      recommended:
        "Tag each raw entry with source, customer segment/ARR tier, lifecycle stage, and underlying job-to-be-done rather than copying requested solutions verbatim. Normalize counts by distinct accounts (so one noisy customer does not distort volume), then cross-reference qualitative themes against behavioral telemetry and churn/lost-deal revenue impact. Share a concise synthesis brief showing the top 3–5 problem clusters, representative evidence quotes, affected revenue, and explicitly deprioritized noise so stakeholders see how every source was weighed.",
      good:
        "Clustering by unique accounts and underlying problems—then triangulating against behavior and revenue—replaces anecdote wars with shared evidence.",
      bad:
        "Counting raw ticket volume or acting on the loudest team's favorite quotes rewards noisy edge cases while missing high-value systemic blockers.",
    },
  },
  {
    id: "pm-p1-13",
    role: "it_product_manager",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "A legacy custom-report builder consumes 25% of your backend maintenance budget, but only 18 customers still use it monthly. However, those 18 accounts represent $620K in annual renewals, and several rely on one scheduled CSV export for board reporting.",
    prompt: "How do you approach sunsetting the legacy module?",
    options: [
      {
        id: "a",
        label:
          "Announce end-of-life in 30 days for everyone and direct users to the new dashboard without inspecting their exact exports.",
      },
      {
        id: "b",
        label:
          "Audit the 18 accounts' exact export queries, close any critical gaps in the modern reporting tool, offer white-glove migration support with a generous notice window, and sunset only once usage hits near zero.",
      },
      {
        id: "c",
        label:
          "Keep maintaining the legacy module indefinitely since $620K ARR is too risky to touch.",
      },
    ],
    feedback: {
      recommended:
        "Option B: treat high-ARR sunsetting as a guided migration program—audit exact workflows, bridge real parity gaps, and retire the module cleanly after customers confirm readiness.",
      good:
        "A targeted migration of 18 accounts is small enough for hands-on support, protecting $620K ARR while reclaiming a quarter of backend maintenance capacity.",
      bad:
        "Abrupt shutdowns trigger preventable executive escalations and churn, while permanent maintenance quietly taxes every future product improvement.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "30-day blanket EOL announcement",
          good: "Fastest calendar date to stop maintaining the old code.",
          bad: "Breaks board-reporting workflows for high-value accounts and sparks renewal churn.",
        },
        {
          optionId: "b",
          label: "Audit, bridge critical gaps, and run guided migrations",
          good: "Retires technical drag permanently while strengthening relationships with the 18 strategic accounts.",
          bad: "Requires short-term coordination with customer success and targeted feature parity work.",
        },
        {
          optionId: "c",
          label: "Maintain the legacy module indefinitely",
          good: "Avoids any migration friction or short-term customer pushback.",
          bad: "Locks 25% of backend maintenance capacity behind less than a handful of legacy workflows.",
        },
      ],
    },
  },
  {
    id: "pm-p1-14",
    role: "it_product_manager",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A beta AI call-summarization feature is performing well with US internal testers. Your VP asks you to turn it on by default for 100% of paying EU healthcare tenants tomorrow morning, before legal finishes verifying regional data residency and DPA coverage.",
    prompt:
      "Would you enable the feature by default for EU healthcare tenants tomorrow?",
    feedback: {
      recommended:
        "No. Healthcare data in the EU carries strict GDPR and contractual obligations; enabling an unverified AI processor by default creates severe regulatory, contractual, and trust exposure.",
      good:
        "Gating regulated regions behind signed legal/privacy approval and explicit opt-in keeps innovation moving safely without risking enterprise contracts or compliance fines.",
      bad:
        "Launching unapproved AI data flows to EU healthcare customers exposes the company to breach notifications, tenant loss, and regulatory penalties far exceeding the value of a few extra days of adoption.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — turn it on by default for all EU healthcare tenants",
          good: "Maximizes immediate beta exposure and satisfies the VP's timeline.",
          bad: "Unacceptable legal, GDPR, and customer-trust risk before residency and DPAs are cleared.",
        },
        {
          optionId: "no",
          label: "No — hold EU healthcare until legal sign-off and use opt-in gating",
          good: "Protects customer data, contractual compliance, and brand credibility while allowing cleared segments to proceed.",
          bad: "Delays rollout for one regulated segment until compliance clears.",
        },
      ],
    },
  },
  {
    id: "pm-p1-15",
    role: "it_product_manager",
    theme: "decision_making",
    format: "short_text",
    context:
      "An enthusiastic PM drafts an 18-page PRD for a new role-based approvals workflow, covering multi-level chains, Slack reminders, delegation rules, and custom email templates. Engineering estimates 11 weeks, but leadership wants validated learning within two sprints.",
    prompt:
      "In 2–3 sentences, explain how you would cut this PRD into a shippable v1 vertical slice.",
    feedback: {
      recommended:
        "Strip v1 down to the single core job: one-step approve/reject by an assigned approver with an audit timestamp and basic in-app notification, moving multi-level chains, delegation, and custom email templates into an explicit 'Out of Scope / Future' section. Tie v1 completion to a measurable learning goal (e.g., % of eligible requests resolved inside the workflow) before funding v2 complexity.",
      good:
        "Scoping a thin end-to-end slice delivers real user value in weeks and prevents investing 11 weeks in edge-case automation nobody has validated yet.",
      bad:
        "Building every speculative edge case before the first user approves a single item delays feedback and locks in rigid architectural assumptions.",
    },
  },
  {
    id: "pm-p1-16",
    role: "it_product_manager",
    theme: "leadership",
    format: "long_text",
    context:
      "Over the last two sprints, mid-sprint requirement tweaks and shifting stakeholder priorities forced your engineering team to abandon 40% of their planned tickets. Morale is low, and the tech lead says engineers no longer trust sprint commitments.",
    prompt:
      "Outline the concrete actions you would take in the next two weeks to rebuild trust and stabilize execution without hiding real business changes.",
    feedback: {
      recommended:
        "Own the disruption directly in the retrospective without blaming stakeholders or engineers. Establish a clear sprint-change protocol: new urgent requests must either wait for the next cycle or explicitly swap out equivalent scope with stakeholder sign-off and written rationale. Hold tighter pre-sprint refinement so acceptance criteria and edge cases are settled before work starts, publish a lightweight 'change budget' or buffer rule for genuine production/sales emergencies, and share customer impact metrics for completed work so engineers see stability paying off.",
      good:
        "Pairing personal accountability with transparent trade-off rules protects engineering focus while giving stakeholders a legitimate path for true emergencies.",
      bad:
        "Promising 'no more changes ever' without stakeholder buy-in fails on the first escalation, while ignoring morale accelerates attrition.",
    },
  },
  {
    id: "pm-p1-17",
    role: "it_product_manager",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Ahead of your peak holiday traffic window (10 weeks away), the tech lead requests allocating 30% of sprint capacity over the next three sprints to migrate a bottleneck reporting table and add read replicas. Sales prefers keeping 100% of capacity on promotional UI features.",
    prompt: "How do you allocate capacity for the next three sprints?",
    options: [
      {
        id: "a",
        label:
          "Deny the infrastructure request so all 100% of engineering stays on visible promotional features.",
      },
      {
        id: "b",
        label:
          "Fund the 30% reliability allocation tied to measurable latency/load-test targets before peak traffic, trimming lower-impact promo polish to fit.",
      },
      {
        id: "c",
        label:
          "Pause all feature work completely for the next three sprints to rewrite the entire reporting subsystem.",
      },
    ],
    feedback: {
      recommended:
        "Option B: invest the scoped 30% capacity in targeted reliability work linked to concrete peak-load SLOs, while still shipping the highest-value promo capabilities.",
      good:
        "Framing infrastructure investments around peak-season revenue protection and explicit load targets helps commercial stakeholders support necessary resilience work.",
      bad:
        "Starving database scalability right before peak traffic invites outages that destroy promotional ROI, while an unrequested full rewrite wastes peak readiness time.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Keep 100% capacity on promo UI features",
          good: "Delivers maximum visible campaign scope if traffic stays modest.",
          bad: "Risks slowdowns or downtime during the exact period that drives the biggest annual revenue.",
        },
        {
          optionId: "b",
          label: "Fund 30% targeted migration tied to load-test targets",
          good: "Protects peak availability while still shipping core promotional value on time.",
          bad: "Requires cutting lower-priority campaign polish and aligning stakeholders on the trade-off.",
        },
        {
          optionId: "c",
          label: "Freeze all features for a full subsystem rewrite",
          good: "Might deliver a cleaner long-term architecture eventually.",
          bad: "Massive overcorrection that starves commercial readiness and introduces fresh rewrite risk before peak.",
        },
      ],
    },
  },
  {
    id: "pm-p1-18",
    role: "it_product_manager",
    theme: "prioritization",
    format: "yes_no",
    context:
      "A Fortune 500 prospect asks for a bespoke PDF invoice layout with custom legal footers during late-stage evaluation. An account executive asks you to slot it straight into next sprint without scoring it against the backlog or checking if other customers need it.",
    prompt:
      "Would you commit the bespoke invoice layout directly into the next sprint without backlog scoring or broader validation?",
    feedback: {
      recommended:
        "No. Run the request through the same prioritization lens as other work: check whether existing template configuration or a manual export works, verify how many other enterprise accounts share the need, and document the displaced item if leadership chooses to pull it forward.",
      good:
        "Consistent triage ensures strategic bets aren't silently crowded out by one-off requests and helps distinguish true market patterns from single-prospect quirks.",
      bad:
        "Bypassing prioritization for every big-logo prospect accumulates unmaintainable forks and leaves core product quality underfunded.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — slot it straight into next sprint un-scored",
          good: "Moves quickly to appease the AE on a high-profile logo.",
          bad: "Sets a precedent that bypasses product governance and silently slips validated roadmap commitments.",
        },
        {
          optionId: "no",
          label: "No — score it, check broader demand, and confirm workarounds",
          good: "Keeps roadmap decisions fair, transparent, and tied to multi-customer leverage.",
          bad: "Requires quick turnaround (usually same day) so sales isn't left waiting for an answer.",
        },
      ],
    },
  },
  {
    id: "pm-p1-19",
    role: "it_product_manager",
    theme: "trade_off",
    format: "short_text",
    context:
      "Your closest competitor just launched an automated Slack alert integration and is using it in sales battles. Engineering can ship a basic webhook-style parity version in 3 weeks, or a deeply interactive, differentiated workflow in 8 weeks.",
    prompt:
      "In 2–3 sentences, explain which option you would pick and what criteria would flip your decision.",
    feedback: {
      recommended:
        "Ship the clean 3-week parity version first behind a clear UX foundation—only if sales telemetry confirms the missing Slack integration is actively losing deals right now—and follow with the differentiated interactive actions in phase two based on real usage. If win/loss data shows prospects rarely care about Slack alerts beyond the press release, skip reactive parity and invest the 8 weeks in a stronger core differentiator.",
      good:
        "Grounds the speed-vs-polish choice in real win/loss evidence rather than competitor panic, avoiding both slow reactions and wasted feature chasing.",
      bad:
        "Automatically cloning every competitor launch hands them control of your roadmap, while ignoring verified deal blockers lets churn compound.",
    },
  },
  {
    id: "pm-p1-20",
    role: "it_product_manager",
    theme: "evaluation",
    format: "long_text",
    context:
      "Your team just launched a new usage-based add-on tier for automated API workflows. Because billing cycles are monthly and enterprise pilots take 45–60 days to ramp, full revenue impact will lag by at least two months.",
    prompt:
      "Design a 30/60/90-day post-launch evaluation framework covering leading indicators, guardrail metrics, and the decision you would make at each checkpoint.",
    feedback: {
      recommended:
        "At Day 30 (leading adoption & health): track qualified workspace activation, first automated workflow completion, setup drop-off, support ticket rate, and billing calculation accuracy; fix UX friction or pricing-page confusion before pushing hard on promotion. At Day 60 (repeat value & conversion): evaluate repeat weekly usage, pilot-to-paid conversion rate, overage surprise complaints, and guardrail impact on core-plan churn; adjust thresholds, messaging, or packaging if friction stalls conversion. At Day 90 (unit economics & expansion): assess net expansion ARR, gross margin against compute/infra cost, retention of add-on cohorts vs. baseline, and decide to scale GTM, iterate pricing tiers, or reposition/sunset.",
      good:
        "Pairing early behavioral leading indicators with lagging revenue and margin metrics lets the team steer quickly without judging a slow-ramp model prematurely.",
      bad:
        "Waiting 90 days in the dark misses fixable onboarding bugs, while judging ultimate pricing success in week 2 misreads enterprise ramp times.",
    },
  },
  {
    id: "pm-p1-21",
    role: "it_product_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "Two hours before a board meeting, you discover that Amplitude reports a 22% lift in feature-driven upgrades this quarter while Salesforce attribution reports only 9%. Nobody has reconciled the definitions yet.",
    prompt: "How do you handle the board deck numbers?",
    options: [
      {
        id: "a",
        label:
          "Show only the 22% Amplitude figure because it tells the strongest growth story for the board.",
      },
      {
        id: "b",
        label:
          "Present Salesforce as the conservative revenue baseline, explicitly flag the definition gap with Amplitude, and commit to a reconciled attribution read right after the meeting.",
      },
      {
        id: "c",
        label:
          "Average the two figures to ~15.5% so the chart looks balanced and avoids tough questions.",
      },
    ],
    feedback: {
      recommended:
        "Option B: preserve executive trust by using the conservative financial source of truth, transparently noting the instrumentation/attribution gap, and following up with the root-cause reconciliation.",
      good:
        "Board members trust teams who flag data discrepancies honestly and understand their tracking limits far more than teams who cherry-pick or invent blended numbers.",
      bad:
        "Cherry-picking the higher metric or inventing an arbitrary average undermines credibility permanently the moment finance or data audits the slide.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Present only the 22% Amplitude lift",
          good: "Creates a punchier short-term narrative slide.",
          bad: "Risks severe credibility damage when finance reconciles revenue against Salesforce later.",
        },
        {
          optionId: "b",
          label: "Use conservative baseline and flag the gap openly",
          good: "Maintains trust, avoids overpromising, and sets a clear accountability action item.",
          bad: "Requires comfortably answering a brief clarifying question during the meeting.",
        },
        {
          optionId: "c",
          label: "Average the two numbers to 15.5%",
          good: "Looks neat on a slide at first glance.",
          bad: "Fabricates a meaningless metric unsupported by either system.",
        },
      ],
    },
  },
  {
    id: "pm-p1-22",
    role: "it_product_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Monthly SMB churn crept up from 3.1% to 4.8% over the last two quarters. To stop the bleeding before quarter-end, the head of customer success proposes automatically offering a 25% annual renewal discount to every account flagged at risk.",
    prompt:
      "Would you roll out the blanket 25% discount offer as your primary churn intervention?",
    feedback: {
      recommended:
        "No. Blanket discounting shrinks revenue from accounts that would have renewed anyway, masks underlying product or onboarding failures, and fails to retain customers leaving because of missing value.",
      good:
        "Running rapid exit interviews and cohort segmentation first identifies whether churn is price-driven, onboarding-driven, or reliability-driven so the intervention actually fixes retention.",
      bad:
        "Using broad discounts as a reflex trains customers to threaten cancellation at renewal and quietly erodes gross margin without repairing the product leak.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — roll out the 25% discount to all at-risk accounts",
          good: "May briefly soften headline logo churn among purely price-sensitive customers.",
          bad: "Subsidizes non-churners, hides real product root causes, and resets price expectations downward.",
        },
        {
          optionId: "no",
          label: "No — segment churn drivers and test targeted fixes first",
          good: "Protects margin and solves the real value or onboarding gap behind the 1.7-point spike.",
          bad: "Takes a focused week or two of analysis and interviews before scaling interventions.",
        },
      ],
    },
  },
  {
    id: "pm-p1-23",
    role: "it_product_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Customers increasingly ask for automated integrations with 25+ external tools (Jira, HubSpot, Workday, Slack, NetSuite). You can either spend 6 months building an in-house workflow/connector engine or embed a third-party iPaaS vendor in 4 weeks with recurring per-tenant fees.",
    prompt:
      "In 2–3 sentences, explain how you would decide between building in-house and embedding a third-party iPaaS.",
    feedback: {
      recommended:
        "Evaluate whether custom integrations are core competitive differentiation or table-stakes connectivity: if they are table stakes, embed the iPaaS to unlock 25+ connectors fast while preserving engineering focus for your core product. Compare 24-month total cost of ownership (vendor fees + maintenance vs. dedicated engineers + opportunity cost), check data-residency/exit-portability terms, and reserve in-house builds strictly for 1–2 flagship integrations that define your core workflow.",
      good:
        "Anchoring build-vs-buy to strategic differentiation, TCO, and exit risk prevents sinking half a year into undifferentiated plumbing.",
      bad:
        "Defaulting to build-everything consumes core product velocity on connector maintenance, while blindly buying without exit clauses invites pricing lock-in.",
    },
  },
  {
    id: "pm-p1-24",
    role: "it_product_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Your company offers a generous free webhook API tier that drives developer sign-ups, but 12% of free accounts now generate 65% of webhook egress infrastructure costs without ever upgrading. Product and finance are considering moving high-volume webhook usage behind a paid plan.",
    prompt:
      "Assess the key risks of introducing this paywall (cannibalization, community trust, support load, and migration/legal exposure) and outline how you would roll it out safely.",
    feedback: {
      recommended:
        "Key risks include alienating developer advocates who drive organic referrals, breaking production automations suddenly, triggering noisy support backlogs, and eroding trust if limits feel punitive or retroactive. Structure the change as a usage-based fair-use ceiling (keeping low-volume hobby/evaluation projects free so PLG acquisition stays intact), publish clear 60–90 day advance notice with self-serve usage dashboards and soft-limit alerts before hard enforcement, verify existing terms of service for modification notice periods, and monitor free-to-paid conversion, referral sign-ups, support ticket spikes, and gross margin recovery closely.",
      good:
        "Targeting runaway infrastructure cost via transparent fair-use limits protects gross margin while keeping the developer acquisition funnel welcoming.",
      bad:
        "Overnight paywalls break customers' live integrations, ignite developer backlash on social channels, and can damage top-of-funnel growth far beyond the infra savings.",
    },
  },
  {
    id: "pm-p1-25",
    role: "it_product_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your Customer Advisory Board (8 loyal enterprise power users) unanimously praises a new workspace navigation redesign. However, two weeks after ramping it to new self-serve sign-ups, Day-7 trial conversion dropped 11% compared with the control.",
    prompt: "How do you reconcile this conflict?",
    options: [
      {
        id: "a",
        label:
          "Ship the redesign to 100% of users anyway because experienced enterprise advisors know the product best.",
      },
      {
        id: "b",
        label:
          "Revert the redesign for everyone immediately and apologize to the advisory board.",
      },
      {
        id: "c",
        label:
          "Segment the data to isolate new-user vs. power-user impact, run rapid usability sessions with failing trial users, and keep the control for new sign-ups while fixing first-time discoverability.",
      },
    ],
    feedback: {
      recommended:
        "Option C: recognize that expert power users and brand-new trial users have fundamentally different mental models—protect trial conversion while diagnosing what tripped up newcomers.",
      good:
        "Triangulating qualitative expert feedback with broad behavioral cohorts prevents optimizing solely for power-user fluency at the expense of new-user acquisition.",
      bad:
        "Treating either power-user opinion or raw aggregate conversion as absolute truth misses the real insight: the redesign helps experts but breaks first-run discoverability.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Ship to 100% based on advisory board praise",
          good: "Keeps your 8 vocal enterprise champions happy.",
          bad: "Ignores an 11% hit to new-user trial conversion driven by expert-user bias.",
        },
        {
          optionId: "b",
          label: "Revert completely for everyone immediately",
          good: "Stops the self-serve trial conversion drop right away.",
          bad: "Throws away genuine navigation improvements that may actually help mature accounts.",
        },
        {
          optionId: "c",
          label: "Segment behavior, test with new users, and fix discoverability",
          good: "Saves trial conversion immediately while preserving valuable improvements for experienced users.",
          bad: "Requires running a quick round of usability tests and temporarily holding back full rollout.",
        },
      ],
    },
  },
  {
    id: "pm-p1-26",
    role: "it_product_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "A junior PM on your team has been working hard on a tricky activation initiative, but has never led a quarterly OKR review with the VP of Product and Finance. Tomorrow's session is high-visibility, and metrics are slightly behind plan.",
    prompt:
      "Would you hand them the review completely solo tomorrow—no prep session or dry run—so they learn by jumping into the deep end?",
    feedback: {
      recommended:
        "No. Give them visible ownership of presenting the narrative and metrics, but hold a 30-minute dry run beforehand to sharpen the storyline, anticipate hard finance/strategy questions, and clarify where you will back them up if scope debates escalate.",
      good:
        "Scaffolded ownership builds real executive presence and confidence while keeping the high-stakes review productive and fair to both the junior PM and leadership.",
      bad:
        "Throwing an unprepared teammate into a tough behind-plan exec review risks shaking their confidence unnecessarily and leaves important strategic trade-offs poorly framed.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — let them run it entirely solo with no prep",
          good: "Creates strong autonomy if they happen to handle tough executive pushback naturally.",
          bad: "Turns a growth opportunity into an avoidable ambush when metrics are off plan.",
        },
        {
          optionId: "no",
          label: "No — keep them as lead presenter, but do a quick dry run first",
          good: "Develops executive communication skills while protecting the quality of the decision-making meeting.",
          bad: "Costs 30 minutes of coaching time the day before the review.",
        },
      ],
    },
  },
];
