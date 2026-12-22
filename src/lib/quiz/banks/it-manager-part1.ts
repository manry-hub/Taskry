import type { QuizQuestion } from "@/types/quiz";

export const IT_MANAGER_PART1: QuizQuestion[] = [
  {
    id: "itm-p1-01",
    role: "it_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "During your last three architecture reviews, a high-performing senior engineer repeatedly talked over two mid-level teammates and dismissed their ideas before they finished explaining them. Afterward, the quieter engineers stopped speaking up in group meetings. The senior engineer seems genuinely unaware of the impact.",
    prompt: "How do you handle this situation?",
    options: [
      {
        id: "a",
        label:
          "Raise it privately in your next 1-on-1 with specific examples, agree on concrete turn-taking habits, and actively invite quieter voices in the next review.",
      },
      {
        id: "b",
        label:
          "Address the interruption publicly during the next review so the whole team sees that respectful communication is enforced.",
      },
      {
        id: "c",
        label:
          "Wait until the mid-year performance review to bundle it with broader feedback so you do not derail their current delivery focus.",
      },
    ],
    feedback: {
      recommended:
        "Option A: give direct, private, behavior-focused feedback early and pair it with active facilitation in the next group setting.",
      good:
        "Coaching the behavior immediately while preserving dignity protects team psychological safety and gives a well-intentioned engineer a clear chance to adjust.",
      bad:
        "Waiting until formal reviews lets silence harden into team culture, while public call-outs often trigger defensiveness instead of self-awareness.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Private 1-on-1 feedback plus active facilitation",
          good: "Pairs specific, timely coaching with immediate protection for quieter teammates during reviews.",
          bad: "Requires you to stay observant and intervene neutrally if the pattern slips in live meetings.",
        },
        {
          optionId: "b",
          label: "Publicly correct the engineer in the next review",
          good: "Signals visibly to the team that interruptions are not tolerated.",
          bad: "Can embarrass an unaware top performer and shift focus away from the technical decision.",
        },
        {
          optionId: "c",
          label: "Defer feedback until the formal mid-year review",
          good: "Avoids an uncomfortable short-term conversation during a busy sprint.",
          bad: "Allows disengagement to compound for months and makes the feedback feel ambushed later.",
        },
      ],
    },
  },
  {
    id: "itm-p1-02",
    role: "it_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Your six-person platform team has worked two consecutive weekends handling avoidable deployment rollbacks and urgent stakeholder escalations. A peer manager suggests granting everyone one extra comp Friday off while keeping the current launch calendar intact.",
    prompt: "Is a single comp day sufficient as your primary burnout-prevention response?",
    feedback: {
      recommended:
        "No. Time off helps recover immediate fatigue, but unless you also reduce alert noise, stabilize releases, and defer non-urgent work, burnout returns the following week.",
      good:
        "Pairing recovery time with structural workload relief treats the cause of exhaustion rather than merely pausing it for 24 hours.",
      bad:
        "Offering a symbolic day off while keeping an unsustainable pace signals that overtime is expected and only rewarded with token gestures.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — grant one comp Friday and keep the launch calendar",
          good: "Acknowledges the weekend effort quickly with minimal pushback from stakeholders.",
          bad: "Leaves the unstable deployment pipeline and overloaded schedule completely unchanged.",
        },
        {
          optionId: "no",
          label: "No — combine recovery time with scope relief and root-cause fixes",
          good: "Directly addresses both short-term fatigue and the operational triggers driving repeat weekend work.",
          bad: "Requires negotiating a temporary pause or slip on lower-priority roadmap items.",
        },
      ],
    },
  },
  {
    id: "itm-p1-03",
    role: "it_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "The VP of Product asks engineering to dedicate 100% of sprint capacity to customer-facing features for the next two quarters to hit a revenue target. Your services are already accumulating brittle workarounds that slow down every release.",
    prompt:
      "In 2–3 sentences, explain how you would frame and negotiate a standing tech-debt budget without sounding like you are resisting product goals.",
    feedback: {
      recommended:
        "Translate tech debt into business throughput and risk—show how a fixed 15–20% capacity allocation (or targeted stabilization sprints) protects the Q2 revenue milestone by preventing rising defect rates and delivery stalls.",
      good:
        "Connecting engineering maintenance directly to release speed, customer reliability, and predictable forecasting turns a turf debate into a shared investment decision.",
      bad:
        "Asking for vague 'refactoring time' or refusing the product target outright makes maintenance look optional and disconnected from company outcomes.",
    },
  },
  {
    id: "itm-p1-04",
    role: "it_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A senior backend role has been open for four months, and your team is stretched thin before a major customer migration. One candidate scored strongly on systems design and coding, but two interviewers flagged that they dismissed feedback during pair programming and gave vague answers about past conflicts with product managers.",
    prompt:
      "Walk through how you decide whether to extend an offer, run a targeted follow-up check, or pass—including the specific risks you weigh and how you manage the short-term delivery gap if you pass.",
    feedback: {
      recommended:
        "Treat collaboration red flags as high-severity signals: run a focused follow-up reference/behavior check only if interviewers agree the signal was ambiguous, otherwise hold the hiring bar and protect the migration through explicit scope cuts, temporary internal rotation, or short-term contractor support.",
      good:
        "Weighing the multi-year cost of a disruptive senior hire against a measurable one-quarter staffing gap keeps hiring standards intact while giving leadership a concrete delivery mitigation plan.",
      bad:
        "Lowering the behavioral bar out of urgency often creates a hidden tax—senior attrition, slower reviews, and conflict—that costs far more than keeping the role open longer.",
    },
  },
  {
    id: "itm-p1-05",
    role: "it_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "A breaking API change shipped to production and disrupted checkout for two enterprise accounts. The Platform team blames Product for skipping the deprecation window, while the Product team blames Platform for lacking automated contract tests.",
    prompt: "What is your first decisive action as IT Manager overseeing both leads?",
    options: [
      {
        id: "a",
        label:
          "Hold a joint blameless review focused on the handoff gap, assign a single owner for API deprecation rules, and add an automated contract-test gate before closing the incident.",
      },
      {
        id: "b",
        label:
          "Side with Platform publicly because skipping the deprecation window violated documented policy, and require Product to seek your sign-off on all future API changes.",
      },
      {
        id: "c",
        label:
          "Tell both teams to resolve the disagreement themselves and report back with a shared proposal at the end of the month.",
      },
    ],
    feedback: {
      recommended:
        "Option A: convert finger-pointing into clear shared ownership and automated prevention before the next release cycle.",
      good:
        "Pairing explicit accountability for the deprecation process with a technical guardrail fixes both the human coordination failure and the detection gap.",
      bad:
        "Publicly siding with one team deepens silos and makes the other defensive, while leaving a heated deadlock unresolved delays protection for enterprise customers.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Blameless review, single policy owner, and contract-test gate",
          good: "Ends the blame cycle quickly while installing both clear ownership and automated protection.",
          bad: "Takes disciplined facilitation to keep both leads focused on systems rather than defending past choices.",
        },
        {
          optionId: "b",
          label: "Publicly side with Platform and add manager sign-off",
          good: "Reinforces the written deprecation policy unambiguously.",
          bad: "Turns you into a permanent bottleneck and overlooks the real missing test coverage.",
        },
        {
          optionId: "c",
          label: "Leave both teams to settle it over the next month",
          good: "Encourages peer autonomy when teams already share high trust.",
          bad: "Leaves customers exposed to another breaking release while resentment simmers.",
        },
      ],
    },
  },
  {
    id: "itm-p1-06",
    role: "it_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "A newly promoted tech lead submitted their first quarterly planning document 48 hours before the executive review. The sequencing is fuzzy and the dependency risks are underdeveloped, though the core direction is sound.",
    prompt: "Should you rewrite the document yourself tonight so it looks polished for executives?",
    feedback: {
      recommended:
        "No. Coach the tech lead through a structured 45-minute edit session so they close the gaps themselves and leave the meeting feeling accountable for their own plan.",
      good:
        "Delegating with targeted scaffolding builds executive readiness in your leads and scales your own leverage as a manager.",
      bad:
        "Silently taking over deliverables teaches new leads that you will rescue rough drafts, erodes their ownership, and traps you in individual-contributor work.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — rewrite it overnight to protect executive perception",
          good: "Guarantees a polished deck for tomorrow's leadership meeting.",
          bad: "Undercuts the new lead's confidence and deprives them of learning how to structure executive tradeoffs.",
        },
        {
          optionId: "no",
          label: "No — give concrete review notes and let the lead revise it",
          good: "Develops the lead's judgment, preserves ownership, and models scalable delegation.",
          bad: "Requires blocking focused coaching time today and accepting slightly imperfect polish if time runs tight.",
        },
      ],
    },
  },
  {
    id: "itm-p1-07",
    role: "it_manager",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "Company leadership announces a three-day-per-week return-to-office policy starting next quarter. Two of your most tenured engineers were hired as remote employees and live in another state, while the rest of the team commutes locally.",
    prompt:
      "In 2–3 sentences, outline how you would manage retention, fairness, and team operating norms without unilaterally defying company policy.",
    feedback: {
      recommended:
        "Document the critical business impact of both engineers to request a formal grandfathered exception from HR/leadership, while anchoring collaboration norms around documented async workflows and scheduled in-person offsites so neither local nor remote staff become second-class.",
      good:
        "Advocating through formal exception channels protects key institutional knowledge while preserving transparent, equitable team rules.",
      bad:
        "Promising unofficial exemptions puts you in conflict with leadership, whereas blindly enforcing relocation risks losing irreplaceable talent overnight.",
    },
  },
  {
    id: "itm-p1-08",
    role: "it_manager",
    theme: "prioritization",
    format: "long_text",
    context:
      "Your team is mid-way through mitigating a P1 billing outage affecting 12% of active checkouts. The CEO joins the engineering war room and begins asking for live root-cause theories and exact ETA updates every five minutes, distracting the two engineers isolating the database failover.",
    prompt:
      "Explain how you would structure communication, protect the incident responders, and keep executives appropriately informed until service is restored.",
    feedback: {
      recommended:
        "Separate command and communication immediately: keep technical responders focused exclusively on restoration, step in as the executive liaison (or assign an incident comms lead), move executive updates to a dedicated status channel on a predictable 15-minute cadence, and state what is known, what is next, and when the next update arrives without guessing ETAs.",
      good:
        "Creating a clean communications boundary honors executive urgency while protecting the cognitive focus needed to end the outage faster.",
      bad:
        "Letting executives interrogate responders mid-incident extends downtime, encourages premature speculation, and increases the chance of a rushed, compounding mistake.",
    },
  },
  {
    id: "itm-p1-09",
    role: "it_manager",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Sales wants to close a marquee enterprise deal this Friday by promising a 99.99% uptime SLA and a 15-minute response guarantee. Your current single-region architecture and six-engineer on-call rotation realistically support 99.9% uptime and a 1-hour response.",
    prompt: "How do you respond to the SLA request?",
    options: [
      {
        id: "a",
        label:
          "Sign the 99.99% SLA to win the deal and worry about upgrading to multi-region failover if the customer actually files a penalty claim.",
      },
      {
        id: "b",
        label:
          "Flatly refuse the deal until engineering spends two quarters building full multi-region redundancy.",
      },
      {
        id: "c",
        label:
          "Propose a phased SLA: commit to 99.9% and a 30-minute critical acknowledgment now, with a costed roadmap and funding plan for 99.99% once contract value justifies the investment.",
      },
    ],
    feedback: {
      recommended:
        "Option C: align contractual promises with real operational capability today while giving Sales a credible, funded path to close higher-tier commitments later.",
      good:
        "Translating architecture limits into concrete cost, staffing, and timeline options lets executives make an informed commercial decision without setting the team up to fail.",
      bad:
        "Signing unachievable SLAs creates guaranteed financial penalties and brutal on-call strain, while flat refusals ignore how engineering enables revenue.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Approve the 99.99% SLA and address gaps reactively",
          good: "Removes friction from closing the deal by Friday.",
          bad: "A single 55-minute outage breaches the entire year's 99.99% error budget (52 minutes), risking breach penalties and churn.",
        },
        {
          optionId: "b",
          label: "Reject the SLA outright until multi-region is built",
          good: "Completely shields engineering from impossible contractual obligations.",
          bad: "Can kill a valuable enterprise deal without offering commercially viable alternatives.",
        },
        {
          optionId: "c",
          label: "Offer a phased SLA tied to a costed reliability roadmap",
          good: "Protects delivery integrity and team health while giving Sales an actionable negotiation path.",
          bad: "Requires rapid alignment with Sales, Legal, and Finance before Friday's call.",
        },
      ],
    },
  },
  {
    id: "itm-p1-10",
    role: "it_manager",
    theme: "evaluation",
    format: "yes_no",
    context:
      "A senior executive asks you to rank every engineer quarterly using lines of code committed and story points completed so compensation adjustments feel 'strictly objective.'",
    prompt: "Would you adopt lines of code and story points as your primary individual performance metrics?",
    feedback: {
      recommended:
        "No. Output-volume metrics measure activity rather than impact and quickly distort engineering behavior toward bloated PRs, inflated estimates, and avoiding mentoring or debugging work.",
      good:
        "Combining outcome-based signals (reliability, delivery predictability, code review quality, cross-team unblockings, and peer feedback) gives a far fairer view of real contribution.",
      bad:
        "Rewarding raw volume punishes the very senior behaviors—simplifying code, deleting dead modules, reviewing others' work, and preventing outages—that create the most leverage.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — rank individuals by lines of code and story points",
          good: "Produces tidy spreadsheet numbers that look easy to defend at a glance.",
          bad: "Triggers Goodhart's Law immediately: teams inflate estimates, split trivial commits, and neglect glue work.",
        },
        {
          optionId: "no",
          label: "No — evaluate holistic outcomes, scope, and team impact",
          good: "Encourages maintainable solutions, honest estimation, mentoring, and sustainable velocity.",
          bad: "Requires more disciplined evidence gathering during reviews and clear calibration rubrics for executives.",
        },
      ],
    },
  },
  {
    id: "itm-p1-11",
    role: "it_manager",
    theme: "situational",
    format: "short_text",
    context:
      "During mid-year reviews, a dependable senior engineer asks to be promoted to Staff Engineer. They deliver every assigned project on time with high code quality, but they rarely influence architecture beyond their own squad or mentor other engineers.",
    prompt:
      "In 2–3 sentences, explain how you would deliver the 'not yet' message constructively and turn it into an actionable six-month growth plan.",
    feedback: {
      recommended:
        "Anchor the conversation in the company's Staff rubric—affirm their strong execution, name the exact gap in cross-team scope and multiplication, and co-assign one high-leverage multi-team initiative plus explicit mentoring milestones with quarterly check-ins.",
      good:
        "Tying promotion readiness to concrete, observable opportunities prevents frustration and shows the engineer you are invested in getting them there rather than moving goalposts.",
      bad:
        "Offering vague feedback like 'be more strategic' leaves a high performer feeling stalled and often pushes them to look externally.",
    },
  },
  {
    id: "itm-p1-12",
    role: "it_manager",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Two senior engineers you hired six weeks ago have still not shipped a meaningful production change. When you check in, both cite the same barrier: critical architecture context, deploy steps, and business rules exist only in old Slack threads and the heads of two founding engineers.",
    prompt:
      "Design a practical 30-day remediation plan that unblocks these two hires immediately while permanently reducing onboarding drag for future hires.",
    feedback: {
      recommended:
        "Assign each new hire a small, end-to-end production slice paired directly with a founding engineer for live shadowing, have the new hires convert what they uncover into concise runbooks and ADRs ('docs as a byproduct of shipping'), and schedule a week-30 friction retrospective to lock in automated setup scripts and clear ownership boundaries.",
      good:
        "Turning new hires' fresh-eyes friction into durable documentation solves both immediate time-to-first-PR and long-term bus-factor risk without pulling founders off delivery for a month-long docs rewrite.",
      bad:
        "Expecting senior hires to silently figure out undocumented systems wastes expensive ramp time and erodes early engagement, while asking founders to write exhaustive wikis rarely finishes.",
    },
  },
  {
    id: "itm-p1-13",
    role: "it_manager",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your strongest backend engineer receives an external offer paying 18% above their current base salary. They tell you they genuinely enjoy the team and product, but the pay gap is hard to ignore. Finance approves at most a 10% counter-offer.",
    prompt: "How do you approach the retention conversation?",
    options: [
      {
        id: "a",
        label:
          "Put the 10% cap on the table transparently, pair it with concrete growth scope (e.g., equity refresh, promo timeline, or tech-lead track) if warranted, and invite an honest decision without guilt-tripping.",
      },
      {
        id: "b",
        label:
          "Warn them that counter-offers rarely work out and suggest they accept the external offer immediately so the team can move on.",
      },
      {
        id: "c",
        label:
          "Make an off-the-record promise of an extra 10% raise next cycle even though Finance has not approved future budget.",
      },
    ],
    feedback: {
      recommended:
        "Option A: be honest about compensation constraints, highlight genuine non-cash and career upside, and preserve trust regardless of which path they choose.",
      good:
        "Transparent tradeoffs respect the engineer's autonomy, avoid breaking your word later, and keep the door open even if they leave for the higher cash package.",
      bad:
        "Unapproved verbal promises destroy management credibility when budgets tighten, while abruptly dismissing a loyal top performer forfeits a real chance to retain them.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Transparent 10% counter plus concrete career scope",
          good: "Respects the engineer's judgment, stays inside Finance guardrails, and preserves a strong relationship either way.",
          bad: "Still risks losing the engineer if pure cash compensation is their decisive constraint.",
        },
        {
          optionId: "b",
          label: "Discourage the counter-offer and tell them to leave",
          good: "Prevents prolonged uncertainty if you believe they have already checked out mentally.",
          bad: "Unnecessarily gives up on someone who explicitly said they like the team and product.",
        },
        {
          optionId: "c",
          label: "Promise an unapproved raise next cycle verbally",
          good: "May convince the engineer to stay for a few more months.",
          bad: "Destroys trust—and risks sudden attrition plus reputational damage—if Finance blocks it later.",
        },
      ],
    },
  },
  {
    id: "itm-p1-14",
    role: "it_manager",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "Mid-quarter, a tech lead asks to suspend the weekly pairing and mentorship hours for two recently hired junior engineers so senior engineers can focus 100% on hitting a tight Q3 release.",
    prompt: "Would you completely cancel junior mentorship pairing for the rest of the quarter?",
    feedback: {
      recommended:
        "No. You can scale pairing down temporarily or scope it directly to Q3 critical-path tasks (like writing tests, bug fixes, or monitoring setup), but cutting support entirely stalls juniors, creates rework, and risks early attrition.",
      good:
        "Right-sizing mentorship around actual delivery work protects the Q3 schedule without abandoning new-hire ramp-up.",
      bad:
        "Leaving junior engineers completely unguided during a crunch multiplies PR review overhead, hides bugs until QA, and turns a short-term sprint squeeze into long-term churn.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — pause all mentorship pairing until after Q3",
          good: "Frees a few scheduled hours immediately for senior engineers.",
          bad: "Stalls junior growth, increases unguided rework, and signals that onboarding is disposable whenever deadlines tighten.",
        },
        {
          optionId: "no",
          label: "No — keep lighter, delivery-aligned pairing intact",
          good: "Maintains steady junior ramp-up while directly contributing useful capacity to Q3 deliverables.",
          bad: "Requires deliberate task slicing from the tech lead so pairing actually accelerates output.",
        },
      ],
    },
  },
  {
    id: "itm-p1-15",
    role: "it_manager",
    theme: "decision_making",
    format: "short_text",
    context:
      "Your engineering group has grown to 12 developers working as a single squad. Standups now run 35 minutes, sprint planning drags past two hours, and PRs sit waiting for reviewers who lack domain context.",
    prompt:
      "In 2–3 sentences, explain the boundary principle you would use to split this into two teams and one coordination ritual you would keep across both.",
    feedback: {
      recommended:
        "Split along cohesive product/domain boundaries with clear API ownership (not by frontend vs. backend layer) so each team of ~6 can ship independently, and keep a lightweight weekly tech-lead sync or cross-team demo to prevent architectural drift.",
      good:
        "Aligning team boundaries with end-to-end value streams shrinks meetings, speeds up domain-informed code reviews, and limits cross-team blocking.",
      bad:
        "Splitting arbitrarily by headcount or technical layer forces constant handoffs and recreates the exact coordination bottleneck in a different form.",
    },
  },
  {
    id: "itm-p1-16",
    role: "it_manager",
    theme: "leadership",
    format: "long_text",
    context:
      "A junior engineer ran a database migration script meant for staging, unaware that a shared `.env` snippet pointed at credentials mirroring production permissions. The service degraded for 20 minutes before rollback. The engineer is visibly shaken and already drafting an apology email to the entire company.",
    prompt:
      "Describe how you would handle the immediate 1-on-1, the company-wide incident communication, and the postmortem so the team learns without destroying psychological safety.",
    feedback: {
      recommended:
        "First calm the engineer privately—thank them for speaking up quickly and stop them from sending a personal blame email. Have leadership send a factual, blameless incident summary. In the postmortem, focus on systemic failures (why a junior's workstation could touch production-equivalent credentials, missing environment guards, and lack of confirmation prompts) and assign concrete engineering guardrails rather than individual discipline.",
      good:
        "Treating human error as the symptom of missing guardrails keeps future issues reported early and produces resilient infrastructure instead of fearful engineers.",
      bad:
        "Allowing public self-blame or punishing an honest mistake pushes teams to hide near-misses, dramatically raising the odds of a catastrophic silent failure later.",
    },
  },
  {
    id: "itm-p1-17",
    role: "it_manager",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Finance gives you budget for one of two options to deliver a mandatory six-month regulatory compliance project: hire one full-time Staff Engineer (estimated 3–4 months to recruit and onboard) or engage two experienced contractors who can start next Monday for the six-month window.",
    prompt: "Which staffing option do you choose?",
    options: [
      {
        id: "a",
        label:
          "Hire the two contractors for the bounded compliance build while assigning one internal engineer as technical owner to ensure clean handoff and long-term maintainability.",
      },
      {
        id: "b",
        label:
          "Hold out for the full-time Staff Engineer because contractors never care as much about code quality.",
      },
      {
        id: "c",
        label:
          "Hire the contractors with zero internal oversight and let them deliver the whole system independently so your team stays focused on roadmap features.",
      },
    ],
    feedback: {
      recommended:
        "Option A: match a fixed, urgent compliance deadline with immediate contractor capacity while anchoring architecture and knowledge transfer inside an internal owner.",
      good:
        "Pairing external burst capacity with internal technical stewardship hits the regulatory deadline without inheriting an unmaintainable black box.",
      bad:
        "Waiting four months for an FTE leaves almost no runway for a six-month mandatory deadline, while unguided contractors routinely produce code your team struggles to operate later.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Two contractors plus an internal technical owner",
          good: "Starts immediately to protect the compliance deadline and guarantees knowledge transfer back to your core team.",
          bad: "Costs a slice of one internal engineer's time for code reviews, architecture alignment, and handoff.",
        },
        {
          optionId: "b",
          label: "Wait 3–4 months to hire one full-time Staff Engineer",
          good: "Builds permanent internal bench strength over the multi-year horizon.",
          bad: "Misses or severely jeopardizes a non-negotiable six-month regulatory deadline.",
        },
        {
          optionId: "c",
          label: "Use contractors fully isolated from internal staff",
          good: "Minimizes short-term distraction for the core engineering squad.",
          bad: "Creates severe handover risk and leaves your team maintaining unfamiliar patterns after the contract ends.",
        },
      ],
    },
  },
  {
    id: "itm-p1-18",
    role: "it_manager",
    theme: "prioritization",
    format: "yes_no",
    context:
      "Over the last four months, CI pipeline times crept from 6 minutes to 38 minutes. Every engineer now runs three to four builds a day, losing hours waiting on feedback and context-switching into Slack while PRs queue.",
    prompt: "Is dedicating a full sprint (or equivalent capacity) right now to cut CI times justified before starting the next feature milestone?",
    feedback: {
      recommended:
        "Yes. A 32-minute regression multiplied across every engineer and every PR silently drains far more capacity over a quarter than a single focused investment sprint to fix caching, parallelization, and flaky tests.",
      good:
        "Quantifying the compounding developer-time tax turns internal tooling from a 'nice to have' into a clear ROI win that speeds up every future milestone.",
      bad:
        "Deferring CI health indefinitely forces teams to batch larger, riskier PRs to avoid waiting—multiplying merge conflicts and defect escape rates.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — invest a focused sprint to restore fast feedback loops",
          good: "Immediately recaptures hours per engineer per week and encourages smaller, safer pull requests.",
          bad: "Visibly delays starting the next feature milestone by one sprint unless communicated with clear payback math.",
        },
        {
          optionId: "no",
          label: "No — keep pushing features and tolerate 38-minute builds",
          good: "Keeps short-term feature output visibly uninterrupted on the roadmap.",
          bad: "Compounds hidden context-switching losses, slows hotfix response during outages, and erodes developer morale.",
        },
      ],
    },
  },
  {
    id: "itm-p1-19",
    role: "it_manager",
    theme: "trade_off",
    format: "short_text",
    context:
      "Your distributed team spans six time zones. Moving to an async-first written culture dramatically reduced meeting fatigue, but two junior engineers recently shared that they feel isolated and often wait a full day when they hit a subtle blocker.",
    prompt:
      "In 2–3 sentences, explain how you would rebalance synchronous and asynchronous rituals without dragging everyone back into constant meetings.",
    feedback: {
      recommended:
        "Preserve async written decisions as the default, but protect one narrow daily overlap window (e.g., 90 minutes) for optional office hours, pairing, and fast blocker resolution—paired with clear escalation norms (if stuck >60 minutes, post context and jump on a huddle).",
      good:
        "Combining high-autonomy async docs with small, intentional live touchpoints gives senior engineers deep-work blocks while keeping juniors connected and unblocked.",
      bad:
        "Swinging back to daily mandatory all-hands meetings penalizes focus time, while staying dogmatically async ignores the real onboarding and mentorship needs of junior staff.",
    },
  },
  {
    id: "itm-p1-20",
    role: "it_manager",
    theme: "evaluation",
    format: "long_text",
    context:
      "During annual performance calibration, a peer manager gives 75% of their team 'Exceeds Expectations' using loose criteria. You applied the rubric consistently and rated only 25% of your equally strong team as 'Exceeds.' Because the bonus pool is fixed, your team stands to receive noticeably smaller raises unless calibration is corrected.",
    prompt:
      "Walk through how you would handle the calibration meeting, protect fairness for your team without inflating your own ratings in retaliation, and improve the rubric for the next cycle.",
    feedback: {
      recommended:
        "Anchor the room on concrete, evidence-based examples tied directly to the published level rubric—ask the peer manager to walk through observable impact for borderline 'Exceeds' cases rather than attacking their motives. Escalate calmly to the calibration facilitator/HR if standards remain visibly skewed. Resist retaliatory grade inflation, and afterward propose shared written calibration anchors and cross-team evidence packets before the next review cycle.",
      good:
        "Defending your team with comparable evidence and systemic rubric fixes upholds fairness and credibility with both executives and your own direct reports.",
      bad:
        "Either staying silent (letting your team get financially penalized for honest grading) or starting a rating-inflation arms race destroys trust in the entire performance system.",
    },
  },
  {
    id: "itm-p1-21",
    role: "it_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "Six months after promoting your strongest individual contributor to tech lead, they are still authoring roughly 80% of the team's complex code themselves. Meanwhile, two mid-level engineers complain they only get trivial bug tickets and rarely understand the broader roadmap.",
    prompt: "How do you coach this tech lead?",
    options: [
      {
        id: "a",
        label:
          "Set an explicit delegation target for the next sprint (e.g., own design review and unblocking instead of the main implementation), pair on breaking down one complex epic for teammates, and review progress weekly.",
      },
      {
        id: "b",
        label:
          "Immediately revert them to an individual contributor role since they clearly prefer coding over leading.",
      },
      {
        id: "c",
        label:
          "Praise their high personal output and let the team adjust naturally once the current roadmap slows down.",
      },
    ],
    feedback: {
      recommended:
        "Option A: treat over-coding as a normal transition habit and replace it with concrete delegation expectations and coaching reps.",
      good:
        "Giving a new lead clear behavioral targets—like designing, reviewing, and letting others ship—accelerates their shift from personal output to team leverage.",
      bad:
        "Demoting them without coaching wastes leadership potential, while praising hero coding reinforces the exact behavior starving their teammates of growth.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Set delegation goals and coach through the transition",
          good: "Directly builds the missing leadership muscle while unlocking growth for the two mid-level engineers.",
          bad: "May cause a brief dip in short-term polish while teammates step up to harder work.",
        },
        {
          optionId: "b",
          label: "Demote back to IC after six months",
          good: "Quickly restores a pure technical contributor role if they genuinely hate management.",
          bad: "Premature without first giving explicit coaching, clear role expectations, and a fair adjustment window.",
        },
        {
          optionId: "c",
          label: "Reward the output and wait for calmer sprints",
          good: "Preserves short-term technical delivery speed.",
          bad: "Roadmap pressure rarely slows down; the bus factor worsens and mid-level engineers eventually leave.",
        },
      ],
    },
  },
  {
    id: "itm-p1-22",
    role: "it_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Frustrated by a six-week backlog on the central data platform team, a product squad bought an unapproved third-party SaaS analytics tool on a corporate credit card and started feeding customer event exports into it.",
    prompt: "Should you ignore the unapproved tool as long as the product squad says it helps them ship faster?",
    feedback: {
      recommended:
        "No. Sending customer events to an unvetted vendor creates immediate privacy, security, and compliance exposure—contain the data flow first, then fix the platform intake bottleneck that pushed the squad to work around IT.",
      good:
        "Enforcing vendor security guardrails while addressing the underlying service-delivery lag stops shadow IT from quietly recurring elsewhere.",
      bad:
        "Looking the other way signals that data-governance policies are optional whenever queues get slow, exposing the company to serious audit or breach liability.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — allow the squad to keep using the unapproved tool",
          good: "Avoids slowing down the product team's current analytics experiment.",
          bad: "Leaves unvetted customer data exposed outside DPA, security, and access-control oversight.",
        },
        {
          optionId: "no",
          label: "No — halt unvetted data exports and resolve the data-queue bottleneck",
          good: "Protects security/compliance posture while treating shadow IT as feedback that central IT intake needs improvement.",
          bad: "Requires an uncomfortable short-term pause plus fast follow-through on either rapid vendor review or self-serve platform tooling.",
        },
      ],
    },
  },
  {
    id: "itm-p1-23",
    role: "it_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "An executive reads an industry article about AI coding assistants and asks you to roll them out across all teams immediately and reduce next year's engineering headcount request by 25%, before you have any internal productivity baseline.",
    prompt:
      "In 2–3 sentences, explain how you would respond constructively to turn this into an evidence-based adoption plan rather than a premature headcount cut.",
    feedback: {
      recommended:
        "Welcome the productivity goal, propose a time-boxed 60-day pilot with security guardrails and clear metrics (cycle time, review load, defect rate, and developer adoption), and tie any future capacity or headcount adjustments to verified internal throughput gains rather than headline vendor claims.",
      good:
        "Separating genuine experimentation from speculative budget cuts keeps leadership trust high while protecting delivery realism and code security.",
      bad:
        "Either agreeing blindly to a 25% headcount cut without data or dismissing AI tools out of hand damages your credibility as a strategic engineering leader.",
    },
  },
  {
    id: "itm-p1-24",
    role: "it_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Your legacy payment-settlement service processes $12M monthly, and only one principal engineer truly understands its edge cases and manual reconciliation jobs. Today they formally notify you they are taking a six-week sabbatical starting in eight weeks.",
    prompt:
      "Outline your eight-week continuity and knowledge-transfer plan, including how you verify the backup engineers are genuinely ready before the sabbatical begins.",
    feedback: {
      recommended:
        "Pair two backup engineers with the principal immediately rather than creating a new single point of failure. Spend weeks 1–2 mapping critical flows, failure modes, and reconciliation runbooks; weeks 3–5 transferring active PRs, deployments, and on-call shadowing to the backups; and weeks 6–8 running a 'sabbatical rehearsal' where the backups handle every settlement run, alert, and simulated rollback independently while the principal only observes and fills documented gaps.",
      good:
        "Verifying readiness through live dry runs under realistic load eliminates hidden tribal-knowledge gaps before the principal goes offline.",
      bad:
        "Relying on passive handover docs or last-week walkthrough meetings routinely leaves backup engineers stranded on day one of the first real reconciliation discrepancy.",
    },
  },
  {
    id: "itm-p1-25",
    role: "it_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Three weeks before a major board product demo, a commercial stakeholder asks your team to add an enterprise SSO integration, calling it 'just a quick auth config.' Your security lead estimates it requires two weeks of engineering plus penetration testing.",
    prompt: "How do you respond to the request?",
    options: [
      {
        id: "a",
        label:
          "Accept the SSO work quietly and ask engineers to stretch evenings so both the demo and the new integration land.",
      },
      {
        id: "b",
        label:
          "Present the real cost and risk clearly—offer either a clean scope swap (dropping an equivalent demo item), a lightweight mocked demo flow clearly labeled as upcoming, or scheduling real SSO right after the board milestone.",
      },
      {
        id: "c",
        label:
          "Tell the stakeholder 'no' immediately without discussing why SSO matters for the board narrative or offering alternatives.",
      },
    ],
    feedback: {
      recommended:
        "Option B: expose the hidden security and schedule cost honestly and frame explicit tradeoff options so stakeholders decide with full facts.",
      good:
        "Offering concrete paths—scope swap, honest prototype, or post-demo milestone—protects both team sustainability and the credibility of the board presentation.",
      bad:
        "Silently absorbing late scope underestimates security rigor and guarantees crunch, while an inflexible 'no' misses the chance to solve the stakeholder's real presentation need.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Quietly absorb the SSO request with extra hours",
          good: "Avoids an immediate pushback conversation with the stakeholder.",
          bad: "Risks shipping rushed, insecure authentication and missing both deadlines due to hidden complexity.",
        },
        {
          optionId: "b",
          label: "Share the real estimate and offer explicit tradeoff options",
          good: "Protects security quality and team focus while helping the stakeholder make an informed executive choice.",
          bad: "Requires clear, calm prioritization leadership from the stakeholder instead of passing the crunch downward.",
        },
        {
          optionId: "c",
          label: "Flatly reject without offering alternatives",
          good: "Defends the original sprint commitment strictly.",
          bad: "Feels obstructive and misses lightweight ways (like an honest UX mockup) to support the board story.",
        },
      ],
    },
  },
  {
    id: "itm-p1-26",
    role: "it_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "Executive leadership is privately evaluating whether to sunset an internal analytics tool that your four-person team maintains. No final decision has been made, yet rumors are already spreading in Slack and two engineers ask you directly during 1-on-1s if their jobs are safe.",
    prompt: "Should you deny the rumors and promise the team nothing is changing to keep morale calm?",
    feedback: {
      recommended:
        "No. Never lie to your team—acknowledge what is genuinely undecided, clarify what you know about timeline and decision owners, and reassure them you will advocate for their roles and share updates promptly as soon as facts solidify.",
      good:
        "Honest, bounded transparency preserves your credibility during ambiguity and keeps engineers from assuming the worst in silence.",
      bad:
        "Fabricating false certainty destroys trust permanently the moment a sunset announcement lands—not just with the affected team, but across every remaining engineer.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — reassure them nothing is changing until it is official",
          good: "Buys brief surface-level calm for a week or two.",
          bad: "Shatters long-term trust in your integrity if leadership proceeds to sunset the tool next month.",
        },
        {
          optionId: "no",
          label: "No — share honest boundaries on what is known and undecided",
          good: "Respects the team as adults, keeps rumors grounded, and protects your credibility through the outcome.",
          bad: "Creates manageable short-term discomfort while leadership finalizes the decision.",
        },
      ],
    },
  },
];
