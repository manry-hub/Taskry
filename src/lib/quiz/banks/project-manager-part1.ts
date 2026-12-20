import type { QuizQuestion } from "@/types/quiz";

export const PROJECT_MANAGER_PART1: QuizQuestion[] = [
  {
    id: "projm-p1-01",
    role: "project_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "During the final week of user acceptance testing (UAT) for a billing portal launch, the VP of Sales asks the team to add 'just one small custom PDF invoice export' for a prospective enterprise client. Engineering estimates two days of coding plus a day of regression testing, which overlaps with the cutover window.",
    prompt: "How do you respond to the request?",
    options: [
      {
        id: "a",
        label:
          "Fold it into the current sprint quietly so Sales stays happy and adjust the launch checklist on the fly.",
      },
      {
        id: "b",
        label:
          "Route it through formal change control with the schedule, QA, and rollback impact laid out, and propose a fast-follow release 10 days post-launch.",
      },
      {
        id: "c",
        label:
          "Reject the request outright because UAT freeze means no exceptions under any circumstance.",
      },
    ],
    feedback: {
      recommended:
        "Option B: apply change control transparently so leadership chooses deliberately between protecting the launch date or absorbing the delay, while giving Sales a concrete post-launch date.",
      good:
        "Pairing a clear impact assessment with a fast-follow option preserves trust across both Sales and Engineering without allowing silent scope creep.",
      bad:
        "Absorbing unvetted work during UAT destabilizes the release candidate and sets a precedent that freeze dates are optional; blanket refusals miss commercially smart trade-offs.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Quietly add it to the current sprint",
          good: "Shows immediate responsiveness to a senior stakeholder.",
          bad: "Hides schedule risk, skips proper regression budgeting, and burns out the team right before launch.",
        },
        {
          optionId: "b",
          label: "Run change control with impact and offer a fast-follow",
          good: "Makes the cost visible, keeps the decision with the sponsor, and gives Sales a realistic commitment they can share with the prospect.",
          bad: "Requires a short escalation meeting that Sales may initially view as friction.",
        },
        {
          optionId: "c",
          label: "Reject outright with no alternative",
          good: "Firmly protects the current launch baseline.",
          bad: "Offers no commercial path forward if the deal genuinely warrants delaying launch by a week.",
        },
      ],
    },
  },
  {
    id: "projm-p1-02",
    role: "project_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A third-party payment gateway certification fell 6 business days behind schedule on the critical path. The launch date was already announced in a customer webinar, and an executive asks you to compress the planned 8-day integration testing window down to 3 days so the public date stays unchanged.",
    prompt: "Would you approve cutting integration testing to 3 days to hold the announced date?",
    feedback: {
      recommended:
        "No. Compressing end-to-end payment testing transfers schedule slip into production defect risk, where double charges or failed payouts cost far more than a one-week launch adjustment.",
      good:
        "Protecting core quality gates while offering targeted mitigation—such as phased rollout, parallelized test suites, or a revised announcement—addresses the slip honestly.",
      bad:
        "Treating QA as an elastic buffer at the end of a waterfall slip creates false confidence and forces the project to pay the debt during live incidents.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — compress testing to 3 days to keep the webinar date",
          good: "Avoids the short-term embarrassment of revising an external commitment.",
          bad: "Leaves high-severity payment failure modes untested right before real customer transactions begin.",
        },
        {
          optionId: "no",
          label: "No — protect critical test coverage and reset the schedule or scope",
          good: "Preserves launch integrity and gives executives accurate risk data to approve a partial launch or revised date.",
          bad: "Requires a difficult stakeholder conversation to explain the date move and update webinar messaging.",
        },
      ],
    },
  },
  {
    id: "projm-p1-03",
    role: "project_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Three autonomous squads—Checkout, Identity, and Customer Support Tooling—share a single quarterly launch milestone. Lately, teams only learn about breaking API or workflow changes during integration week, and adding another mandatory 20-person daily standup is already meeting resistance.",
    prompt:
      "In 2–4 sentences, what lightweight coordination mechanism would you put in place to surface cross-squad dependencies early without centralizing every team's daily work?",
    feedback: {
      recommended:
        "Establish a weekly 30-minute dependency sync (Scrum of Scrums) with one representative per squad reviewing a shared milestone and integration-contract board, paired with async interface-change alerts and explicit due dates two sprints ahead of integration.",
      good:
        "Strong answers combine low meeting overhead, clear ownership per dependency, contract-first milestones, and early warning thresholds before integration week.",
      bad:
        "Weak answers rely solely on ad-hoc Slack chats, merge all three squads into one bloated standup, or wait until UAT to verify cross-team assumptions.",
    },
  },
  {
    id: "projm-p1-04",
    role: "project_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Six weeks before your company's SOC 2 Type II audit, your single-source compliance logging vendor announces it has been acquired by a competitor. Support response times have already doubled, two account engineers resigned, and your team stores 14 months of immutable audit logs in their hosted platform.",
    prompt:
      "Draft your risk register entry and contingency plan: identify the top 3 concrete risks, rate likelihood/impact, specify early warning triggers, and outline immediate containment plus medium-term exit steps.",
    feedback: {
      recommended:
        "Log distinct risks for (1) audit evidence unavailability or export throttling, (2) SLA/security-posture degradation during ownership transition, and (3) contract/pricing lock-in. Pair each with quantified triggers (e.g., export latency >24h or unanswered P1 ticket >4h), immediate verified cold backups of the 14-month log archive, executive escalation with legal SLA review, and a parallel proof-of-concept for an alternate vendor post-audit.",
      good:
        "Comprehensive plans separate immediate audit-survival actions from longer-term vendor migration, assign named owners, tie triggers to measurable thresholds, and loop in Security and Legal early.",
      bad:
        "Generic advice like 'monitor closely and look for alternatives' misses the urgent log-export verification, contractual obligations, and audit-window timing.",
    },
  },
  {
    id: "projm-p1-05",
    role: "project_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Two weeks before launching a new EU self-service portal, Legal submits a change request requiring updated cookie-consent copy plus server-side audit logging of consent timestamps. Copy updates take 2 hours; immutable logging requires a schema migration and 4 days of engineering work.",
    prompt: "How should you bring this through the Change Control Board (CCB)?",
    options: [
      {
        id: "a",
        label:
          "Bundle both items together and delay launch by 4 days without exploring whether the logging requirement applies on day one.",
      },
      {
        id: "b",
        label:
          "Split the request into copy (immediate) and immutable logging (validate regulatory necessity with Legal/DPO), and present options for full delay vs. interim compliant logging.",
      },
      {
        id: "c",
        label:
          "Ship the copy change now and defer all consent logging to Q4 backlog so the marketing launch stays on track.",
      },
    ],
    feedback: {
      recommended:
        "Option B: decompose the change so low-risk compliance work proceeds immediately while clarifying the exact legal threshold for day-one logging versus a temporary verifiable workaround.",
      good:
        "Separating mandatory regulatory gates from gold-plated implementation details lets the CCB protect both compliance and delivery speed.",
      bad:
        "Blindly deferring legal logging creates regulatory exposure, whereas blindly bundling everything can cause avoidable launch delays.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Bundle both and accept a 4-day slip",
          good: "Guarantees full adherence to Legal's initial phrasing.",
          bad: "Skips checking whether a lighter day-one audit trail (e.g., structured log sink) satisfies the requirement without a schema migration.",
        },
        {
          optionId: "b",
          label: "Split items, confirm regulatory bar, present options",
          good: "Fast-tracks the trivial copy fix and ensures launch timing is decided against real legal risk, not assumptions.",
          bad: "Requires rapid alignment between Legal, Security, and Engineering within 24 hours.",
        },
        {
          optionId: "c",
          label: "Ship copy and push logging to Q4",
          good: "Holds the original marketing launch date.",
          bad: "Exposes the company to GDPR enforcement and retrospective audit findings on launch day.",
        },
      ],
    },
  },
  {
    id: "projm-p1-06",
    role: "project_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "During your last three sprint retrospectives, the delivery team generated 12 action items, but none were assigned explicit owners or capacity, and zero were completed. Engagement has dropped sharply—engineers now give one-word answers because they feel retros are theater.",
    prompt: "Would you dedicate the next retrospective entirely to closing, assigning, or explicitly retiring those 12 overdue items before brainstorming new ones?",
    feedback: {
      recommended:
        "Yes. Demonstrating follow-through rebuilds psychological safety and proves that raising friction produces change; adding a fresh batch of unowned notes only deepens cynicism.",
      good:
        "Trimming the list down to 1–2 realistic, owned, sprint-allocated improvements restores credibility and turns retros back into an operational tool.",
      bad:
        "Continuing to collect feedback while ignoring prior commitments teaches the team that speaking up is a waste of time.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — resolve or retire old items first",
          good: "Proves accountability, clears stale debt, and resets expectations to fewer, owned actions.",
          bad: "Temporarily defers discussion of brand-new sprint pain points by one cycle (unless an urgent blocker is flagged).",
        },
        {
          optionId: "no",
          label: "No — run a normal retro and add new action items",
          good: "Follows the calendar template consistently.",
          bad: "Signals to the team that previous commitments do not matter, accelerating disengagement.",
        },
      ],
    },
  },
  {
    id: "projm-p1-07",
    role: "project_manager",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "Your organization has only one senior data migration engineer. She is scheduled 80% on the billing database cutover (hard contractual deadline in 5 weeks) and 60% on the executive analytics warehouse migration (board demo in 6 weeks). Both project sponsors consider their initiative top priority.",
    prompt:
      "In 2–4 sentences, how do you resolve this 140% overallocation and prevent the engineer from silently becoming a single point of failure?",
    feedback: {
      recommended:
        "Quantify the collision in a single joint capacity view for both sponsors so leadership explicitly sequences work (protecting the contractual billing deadline first, scoping a minimal dataset for the board demo), while pairing a mid-level engineer to shadow and document migration scripts to eliminate single-person risk.",
      good:
        "Effective answers force an explicit priority choice at the sponsor level, protect focus against thrashing, and start knowledge transfer immediately.",
      bad:
        "Weak answers tell the engineer to 'try to balance both,' quietly shift her hours without sponsor visibility, or promise unapproved overtime.",
    },
  },
  {
    id: "projm-p1-08",
    role: "project_manager",
    theme: "prioritization",
    format: "long_text",
    context:
      "Your customer onboarding modernization program has $18,000 left in contingency budget, but $95,000 of pending change requests from three departments: (1) automated SSO provisioning ($32k, requested by Enterprise Sales for 2 late-stage deals), (2) localized Spanish error messages ($16k, requested by LatAm Ops for an upcoming market entry), (3) custom dashboard theme builder ($28k, requested by Marketing), and (4) automated rollback alerts ($19k, requested by SRE after a recent staging incident).",
    prompt:
      "Propose a prioritization decision using clear criteria (revenue/contract commitment, operational risk, cost vs. remaining budget, and reversibility). Explain what you fund, what you defer, what you reject, and how you frame the message to the sponsors whose requests are not funded.",
    feedback: {
      recommended:
        "Avoid stretching $18k over $95k or disguising unbudgeted spend. Evaluate against hard constraints: automated rollback alerts ($19k) or Spanish error messages ($16k) fit closest to available contingency, while SSO ($32k) requires an explicit executive funding decision backed by deal-size ROI and Sales budget contribution, and the theme builder ($28k) should be rejected or pushed to phase 2. Frame every non-funded decision around objective scoring criteria and clear re-entry gates.",
      good:
        "Strong answers explicitly address the budget ceiling, distinguish 'must-have risk/revenue' from 'nice-to-have polish,' and specify whether sponsors must bring incremental budget rather than pretending contingency can stretch.",
      bad:
        "Weak answers try to partially build all four items simultaneously, ignore the $18k cap without naming who funds the gap, or rank requests solely by stakeholder seniority.",
    },
  },
  {
    id: "projm-p1-09",
    role: "project_manager",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Your contracted vendor's automated payment reconciliation API is 4 weeks late. Delaying general availability (GA) postpones $400k in expected quarterly renewals, but Finance says they can process reconciliation manually via CSV scripts for up to 150 accounts/day before errors spike.",
    prompt: "Which trade-off path do you recommend to the steering committee?",
    options: [
      {
        id: "a",
        label:
          "Launch GA to all customers immediately and absorb unlimited manual reconciliation until the API arrives.",
      },
      {
        id: "b",
        label:
          "Run a capped, controlled GA limited to priority renewal accounts within Finance's 150/day ceiling, with clear error-audit checks and a contractual milestone date for the vendor API.",
      },
      {
        id: "c",
        label:
          "Terminate the vendor immediately and rebuild the reconciliation engine in-house before launching anything.",
      },
    ],
    feedback: {
      recommended:
        "Option B: match launch volume directly to Finance's verified manual capacity so you protect renewal revenue without breaking back-office controls or triggering a costly rewrite.",
      good:
        "Time-boxing a capped manual bridge turns a binary delay/disaster choice into a managed rollout with objective safety limits.",
      bad:
        "Uncapped manual work collapses under volume and introduces financial misstatements; starting a mid-flight vendor rebuild guarantees missing the renewal window.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Uncapped GA with full manual reconciliation",
          good: "Captures full launch visibility right away.",
          bad: "Exceeds Finance's safe threshold, risking reconciliation errors, staff burnout, and delayed customer payouts.",
        },
        {
          optionId: "b",
          label: "Capped GA aligned with Finance's safe capacity",
          good: "Protects the highest-value renewals while keeping operational risk bounded and monitored daily.",
          bad: "Requires active cohort gating and tight coordination between Sales, Customer Success, and Finance.",
        },
        {
          optionId: "c",
          label: "Cancel vendor and rebuild in-house",
          good: "Removes external vendor dependency over the long term.",
          bad: "Introduces multi-month delay, sunk cost, and forfeits near-term renewal revenue.",
        },
      ],
    },
  },
  {
    id: "projm-p1-10",
    role: "project_manager",
    theme: "evaluation",
    format: "yes_no",
    context:
      "Every Friday, project leads fill out a red/amber/green (RAG) status slide. Over the past two quarters, 80% of projects reported 'Green' until two weeks before launch, then abruptly flipped to 'Red' due to hidden integration defects or unfinished sign-offs.",
    prompt: "Would you replace subjective RAG self-reporting with milestone-based evidence gates (e.g., passing UAT script count, signed-off runbooks, verified external dependencies)?",
    feedback: {
      recommended:
        "Yes. Watermelon projects (green on the outside, red on the inside) happen when status reflects optimism instead of objective completion criteria. Evidence-based gates expose slippage weeks earlier when options still exist.",
      good:
        "Anchoring status reports to concrete artifacts (merged code, completed tests, vendor sign-offs) removes politics from health reporting and makes trends auditable.",
      bad:
        "Relying on gut-feel color ratings rewards optimism bias and punishes candid leads who flag risks early.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — tie status colors to objective evidence gates",
          good: "Surfaces true variance early and creates consistent standards across every team.",
          bad: "Takes brief upfront effort to define 4–6 clear gate criteria per project phase.",
        },
        {
          optionId: "no",
          label: "No — keep subjective RAG slides and ask leads to be more honest",
          good: "Zero process change required.",
          bad: "Exhortations to 'be honest' rarely overcome structural pressure to appear green in executive decks.",
        },
      ],
    },
  },
  {
    id: "projm-p1-11",
    role: "project_manager",
    theme: "situational",
    format: "short_text",
    context:
      "An API deprecation project has stalled for two weeks because Security, Platform Engineering, and Product Management each assume they hold veto power over the sunset timeline, and no single person is designated as the final tie-breaker.",
    prompt:
      "In 2–4 sentences, how do you restructure the RACI matrix and run the decision meeting to break the deadlock cleanly?",
    feedback: {
      recommended:
        "Assign exactly one Accountable (A) executive/lead for the sunset date, make Security and Platform Consulted (C) with explicit mandatory guardrails (e.g., zero unmitigated vulnerabilities, migration docs live), and run a single time-boxed decision review using those guardrails as the exit criteria.",
      good:
        "Strong answers insist on a single 'A', separate non-negotiable compliance constraints from negotiable preferences, and document the signed-off timeline publicly.",
      bad:
        "Weak answers assign multiple 'A' owners, schedule recurring consensus meetings with no deadline, or bypass Security/Platform entirely.",
    },
  },
  {
    id: "projm-p1-12",
    role: "project_manager",
    theme: "problem_solving",
    format: "long_text",
    context:
      "An offshore implementation partner reports that the new warehouse scanning application is '100% dev-complete' 10 days before cutover. However, your internal Operations and IT Support teams have not seen a single runbook, monitoring alert threshold, credential rotation procedure, or escalation tree—and the partner's contract rolls off 5 days after go-live.",
    prompt:
      "Outline your 10-day operational handoff plan: what readiness artifacts you require, who must shadow/verify each piece, what go/no-go criteria gate the cutover, and how you adjust the partner's roll-off or hypercare clause if gaps remain.",
    feedback: {
      recommended:
        "Treat 'dev-complete' as insufficient for launch. Immediately institute a structured Operational Readiness Review (ORR) covering runbooks, dashboards/alerts, rollback drills, access/secrets transfer, and L1/L2 escalation paths. Require internal Ops to execute at least one live troubleshooting drill independently (reverse shadowing). Gate go-live on signed-off ORR checklists and negotiate retaining key vendor engineers in paid hypercare until zero P1/P2 handoff gaps remain.",
      good:
        "Great plans prioritize hands-on verification over passive slide decks, protect the support team from orphaned production code, and connect commercial milestones (final invoice / roll-off) to operational readiness.",
      bad:
        "Weak plans accept the vendor's verbal 'everything is ready,' schedule a single one-hour handover call on day 9, or let the partner depart before real production traffic is stabilized.",
    },
  },
  {
    id: "projm-p1-13",
    role: "project_manager",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your flagship IoT release depends on a hardware partner's sensor shipment, which just slipped 6 weeks due to component shortages. Software certification requires 3 weeks with physical devices, and Partner Marketing has already booked trade-show booth demos.",
    prompt: "What is the strongest strategic move to preserve the program's overall value?",
    options: [
      {
        id: "a",
        label:
          "Freeze all software and marketing work until the hardware arrives so nothing is wasted.",
      },
      {
        id: "b",
        label:
          "Decouple the critical path: shift engineers onto hardware-in-the-loop/mocked firmware tests and pre-certification prep, secure 3–5 early engineering-sample units for demos/certification, and re-baseline commercial launch dates cleanly.",
      },
      {
        id: "c",
        label:
          "Keep the original commercial launch date unchanged and ship software updates to empty customer dashboards on day one.",
      },
    ],
    feedback: {
      recommended:
        "Option B: minimize idle time by decoupling what can proceed without full production stock, expedite a tiny batch of engineering samples for high-leverage milestones (certification + trade show), and reset external GA commitments honestly.",
      good:
        "Smart program managers protect momentum on independent tracks while refusing to promise full delivery on hardware that does not yet exist.",
      bad:
        "Full freezes waste team capacity and miss certification prep; launching empty software damages brand credibility with early adopters.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Freeze software and marketing completely",
          good: "Prevents building against slightly changing hardware assumptions.",
          bad: "Creates 6 weeks of idle burn and leaves the team scrambling once units finally land.",
        },
        {
          optionId: "b",
          label: "Decouple tracks, expedite samples, re-baseline GA",
          good: "Preserves trade-show value, shortens post-arrival certification time, and sets honest market expectations.",
          bad: "Requires tight coordination with the hardware partner to source scarce engineering samples.",
        },
        {
          optionId: "c",
          label: "Launch software without sensors on original date",
          good: "Keeps an internal milestone box checked.",
          bad: "Delivers an unusable product experience and triggers avoidable customer support escalation.",
        },
      ],
    },
  },
  {
    id: "projm-p1-14",
    role: "project_manager",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A single contractor wrote and maintains every Terraform deployment module for a multi-region infrastructure upgrade launching in 4 weeks. Today he submitted his 2-week notice. Management wants to proceed with the production cutover exactly as planned because 'the scripts already work.'",
    prompt: "Would you proceed with the production cutover as scheduled without first verifying knowledge transfer and rollback capability?",
    feedback: {
      recommended:
        "No. Launching critical infrastructure right after losing the sole maintainer creates extreme recovery risk—even 'working' scripts fail during unexpected drift or regional rollbacks.",
      good:
        "Converting the remaining 2 weeks into structured pairing, state-file documentation, and a dry-run rollback executed by FTE staff protects business continuity.",
      bad:
        "Proceeding blindly swaps a short schedule slip for the risk of an extended, unrecoverable outage with zero internal expertise.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — proceed on schedule since scripts currently pass",
          good: "Avoids renegotiating the cutover calendar with leadership.",
          bad: "Leaves the FTE team unable to debug state corruption, IAM failures, or rollback steps on launch night.",
        },
        {
          optionId: "no",
          label: "No — require FTE-led dry runs and hold go/no-go until transferable",
          good: "De-risks the release permanently and uses the contractor's final 10 days for highest-value handoff.",
          bad: "May push the production cutover by 1–2 weeks if internal engineers uncover undocumented dependencies.",
        },
      ],
    },
  },
  {
    id: "projm-p1-15",
    role: "project_manager",
    theme: "decision_making",
    format: "short_text",
    context:
      "During an executive steering review, your sponsor confidently announces that next month's Q3 launch includes full active-active multi-region failover. Six weeks ago, an engineering lead sent an email chain downgrading it to single-region active-passive—but the change was never formally updated in the project charter or steering deck.",
    prompt:
      "In 2–4 sentences, how do you correct this expectation reset immediately and prevent buried email decisions from happening again?",
    feedback: {
      recommended:
        "Acknowledge the gap candidly in the room without blaming the engineer, present the exact current scope (active-passive, recovery time objective, and what multi-region costs in time/budget), and confirm whether to keep the Q3 date or re-scope. Afterward, adopt a rule that scope changes only take effect once logged in a single decision register and signed off on the steering deck.",
      good:
        "Strong answers address the misunderstanding directly, frame the recovery option clearly for the sponsor, and close the governance loophole.",
      bad:
        "Weak answers stay silent during the meeting to avoid embarrassment, point fingers at the email sender, or secretly force engineering to attempt active-active in four weeks.",
    },
  },
  {
    id: "projm-p1-16",
    role: "project_manager",
    theme: "leadership",
    format: "long_text",
    context:
      "Nine days before a coordinated press embargo, the Engineering Lead refuses to sign off on launch because of three intermittent timeout bugs affecting 2% of search queries. The Marketing Director insists on launching because paid media, PR briefings, and partner webinars are already locked in and cost $120k.",
    prompt:
      "Walk through how you facilitate this escalation to a clean executive decision: how you gather neutral facts before the meeting, frame both sides fairly, propose middle-ground options (if viable), and document the final commitment.",
    feedback: {
      recommended:
        "Before the meeting, quantify facts rather than positions: exact reproduction rate, user impact, retry behavior, fix ETA, and hard cancellation/rebooking penalties on the $120k media spend. In the room, align both leaders on shared business risk, present three clear options (delay launch & reschedule media; launch with fallback/circuit-breaker + hotfix SLA and support script; narrow launch segment), drive an explicit Accountable executive sign-off, and record the accepted risk, monitoring triggers, and rollback threshold in the launch log.",
      good:
        "Effective facilitation turns an adversarial clash into a transparent risk-versus-cost decision backed by shared data and pre-agreed operational safeguards.",
      bad:
        "Taking sides emotionally, letting the loudest voice win, or skipping written documentation of accepted launch risks leaves the team exposed post-launch.",
    },
  },
  {
    id: "projm-p1-17",
    role: "project_manager",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Halfway through a fixed-budget platform migration, actual burn rate is 14% above forecast because requirements discovery took 3 extra weeks. You have two external contractors booked for the next 8 weeks, and core feature development is not yet finished.",
    prompt: "What is the most disciplined way to reallocate the remaining budget?",
    options: [
      {
        id: "a",
        label:
          "Keep burning at the current rate and ask Finance for a 20% top-up the week before funds run out.",
      },
      {
        id: "b",
        label:
          "Re-forecast the estimate-to-complete (ETC) immediately, trim non-essential scope, reassign contractor hours strictly to critical-path deliverables, and present Finance with the exact funding gap and options now.",
      },
      {
        id: "c",
        label:
          "Cut both contractors immediately today to hit the original monthly spend line, regardless of missing core deliverables.",
      },
    ],
    feedback: {
      recommended:
        "Option B: surface the updated ETC early while you still have runway to negotiate scope reductions, contractor phasing, or incremental funding without panic.",
      good:
        "Proactive financial forecasting gives sponsors real choices months before the cash cliff arrives.",
      bad:
        "Waiting until funds run out forces crisis cuts; abruptly pulling contractors mid-sprint destroys velocity and leaves unfinished work behind.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Keep spending and ask for funds at the last minute",
          good: "Maintains short-term continuity for the team.",
          bad: "Destroys Finance's trust and invites an emergency project freeze.",
        },
        {
          optionId: "b",
          label: "Re-forecast ETC, focus spend on critical path, align early",
          good: "Protects delivery of must-have value while giving leadership time to choose between extra budget or smaller scope.",
          bad: "Requires tough conversations with product owners about deferring lower-tier features.",
        },
        {
          optionId: "c",
          label: "Terminate both contractors immediately",
          good: "Halts variable spend instantly.",
          bad: "Overloads core FTEs and leaves critical migration milestones stranded.",
        },
      ],
    },
  },
  {
    id: "projm-p1-18",
    role: "project_manager",
    theme: "prioritization",
    format: "yes_no",
    context:
      "At your launch-readiness go/no-go meeting, all functional tests pass except three items: two minor P2 visual padding glitches on secondary settings screens, and one intermittent keyboard focus trap on the checkout modal that blocks screen-reader and keyboard-only users from completing payment.",
    prompt: "Would you sign off on launching today with the keyboard focus trap still open?",
    feedback: {
      recommended:
        "No. Minor padding glitches can safely ship as fast-follow polish, but a keyboard focus trap on checkout completely blocks a subset of paying users and creates immediate accessibility/legal compliance risk.",
      good:
        "Distinguishing cosmetic friction from functional/accessibility blockers keeps go/no-go gates principled and user-centered.",
      bad:
        "Treating core checkout accessibility as optional excludes real customers and signals that readiness checklists bend whenever a date arrives.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — ship today and fix all three bugs next sprint",
          good: "Checks off the planned release date.",
          bad: "Blocks keyboard-only and assistive-technology users from paying and exposes the company to accessibility complaints.",
        },
        {
          optionId: "no",
          label: "No — hold launch until the checkout focus trap is fixed, defer the P2 padding bugs",
          good: "Protects revenue accessibility and legal compliance while showing pragmatism on cosmetic defects.",
          bad: "Delays launch briefly until the modal fix is verified.",
        },
      ],
    },
  },
  {
    id: "projm-p1-19",
    role: "project_manager",
    theme: "trade_off",
    format: "short_text",
    context:
      "A statutory regulatory filing deadline cannot move by even one day. Engineering estimates that building both the automated validation rules engine and the self-service admin configuration portal exceeds remaining capacity by 3 person-weeks.",
    prompt:
      "In 2–4 sentences, which scope trade-off do you propose so you meet the immovable deadline without sacrificing compliance accuracy?",
    feedback: {
      recommended:
        "Protect the regulatory validation rules engine as non-negotiable launch scope and defer the self-service admin UI to phase 2, substituting a version-controlled config file or lightweight ops script for the handful of initial rule changes. Confirm explicitly with Compliance that this keeps auditability intact.",
      good:
        "Smart trade-offs freeze the immovable constraint (deadline + accuracy) and cut internal convenience UI rather than core logic or testing.",
      bad:
        "Weak answers try to compress QA, build half of both features, or assume engineering can absorb 3 extra weeks through crunch.",
    },
  },
  {
    id: "projm-p1-20",
    role: "project_manager",
    theme: "evaluation",
    format: "long_text",
    context:
      "Your team delivered a customer self-service returns portal on time, on budget, and with zero P1 outages during launch week. However, 30 days later, only 19% of eligible customers use it (target: 60%) and support tickets mentioning 'returns confusion' rose 40%.",
    prompt:
      "How do you run an outcome-focused post-launch evaluation? Detail the metrics and user signals you inspect, the root-cause hypotheses you test across product/UX/communications/ops, and how you update future project success criteria so 'on time, on budget' is no longer mistaken for success.",
    feedback: {
      recommended:
        "Separate delivery metrics (schedule, budget, uptime) from outcome metrics (adoption, ticket deflection, completion funnel drop-off). Audit session replays/funnel steps for abandonment points, categorize the 40% ticket spike by exact failure reason (missing policy clarity, confusing form errors, discoverability, edge-case eligibility), interview support agents and non-adopters, and run targeted fixes before declaring the project closed. Going forward, embed a 30/60/90-day outcome gate in the project charter with named business owners.",
      good:
        "Strong evaluations treat launch day as the start of value measurement, combine quantitative telemetry with frontline qualitative feedback, and feed lessons back into intake charters.",
      bad:
        "Weak evaluations celebrate delivery KPIs while shrugging off adoption as 'Marketing's problem,' or jump straight to feature rewrites without diagnosing the ticket categories.",
    },
  },
  {
    id: "projm-p1-21",
    role: "project_manager",
    theme: "situational",
    format: "single_choice",
    context:
      "A department head repeatedly bypasses your agreed intake process by direct-messaging a senior engineer in Slack to 'quickly reorder' sprint tasks. The engineer feels pressured to say yes, and twice this month committed sprint goals slipped as a result.",
    prompt: "How do you address this pattern constructively?",
    options: [
      {
        id: "a",
        label:
          "Tell the engineer to ignore all direct messages from leadership and let the tickets pile up silently.",
      },
      {
        id: "b",
        label:
          "Coach the engineer to route urgent pings through you, then meet 1-on-1 with the department head to align on the business urgency and establish a fast-track intake SLA so urgent requests don't need backdoors.",
      },
      {
        id: "c",
        label:
          "Publicly call out the department head in the next company-wide sprint review so everyone sees the rule violation.",
      },
    ],
    feedback: {
      recommended:
        "Option B: remove personal pressure from the engineer, address the root cause privately with the stakeholder (often slow intake response), and give them a legitimate fast lane that keeps priorities transparent.",
      good:
        "Protecting team focus while fixing why stakeholders bypass the system resolves the behavior durably instead of starting turf wars.",
      bad:
        "Public shaming damages cross-functional trust, and silent ignoring breaks working relationships and hides genuinely urgent issues.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Tell the engineer to ignore the department head",
          good: "Prevents immediate mid-sprint task switching.",
          bad: "Puts the engineer in an awkward political bind and leaves truly urgent requests unseen.",
        },
        {
          optionId: "b",
          label: "Shield the engineer and build a fast-track SLA 1-on-1",
          good: "Restores single-queue discipline, preserves respect, and fixes the intake friction driving backchannel requests.",
          bad: "Takes a direct conversation and ongoing consistency during the first few weeks.",
        },
        {
          optionId: "c",
          label: "Publicly call out the stakeholder in sprint review",
          good: "Signals rules firmly to the room.",
          bad: "Erodes psychological safety and triggers defensive escalation instead of collaboration.",
        },
      ],
    },
  },
  {
    id: "projm-p1-22",
    role: "project_manager",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A cloud implementation vendor has missed two consecutive UAT build drop dates. On today's call, their account manager verbally promises that 'next Tuesday's build will definitely be complete and tested,' without offering a revised task plan, defect list, or interim demo.",
    prompt: "Would you rely on that verbal commitment to keep next sprint's internal UAT schedule unchanged?",
    feedback: {
      recommended:
        "No. Two missed milestones in a row establish a pattern; relying on unverified verbal assurance exposes your own QA team to idle time and another sudden slip.",
      good:
        "Require concrete evidence before booking internal testers—an itemized completion checklist, demo of working paths, and contractual escalation if the next checkpoint misses.",
      bad:
        "Repeatedly scheduling downstream teams around unproven promises erodes internal credibility and wastes expensive QA capacity.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — keep the UAT calendar based on their verbal promise",
          good: "Avoids updating the schedule if the vendor miraculously hits Tuesday.",
          bad: "High likelihood of a third miss, leaving internal testers stranded and delaying executive escalation another week.",
        },
        {
          optionId: "no",
          label: "No — require verifiable readiness evidence and trigger recovery governance",
          good: "Protects internal team capacity, creates accountability, and surfaces true progress 48–72 hours before UAT starts.",
          bad: "Adds temporary firmness to the vendor relationship that the account manager may resist.",
        },
      ],
    },
  },
  {
    id: "projm-p1-23",
    role: "project_manager",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "You are leading a legacy ERP migration across 400 regional branch offices. Each region peaks during different retail seasons, local managers have mixed technical comfort, and executive leadership has zero appetite for weekend downtime during peak trading months.",
    prompt:
      "In 2–4 sentences, outline the rollout strategy (phasing, pilot selection, readiness gates, and rollback posture) you would recommend instead of a big-bang cutover.",
    feedback: {
      recommended:
        "Roll out in regional waves sequenced around each region's off-peak calendar, starting with a representative pilot cohort (high-volume + low-tech branches) to validate training, data conversion, and support scripts. Enforce per-wave readiness gates (data reconciliation, manager sign-off, local floor champions) and keep legacy read-only/rollback capability active until each wave clears two stable close cycles.",
      good:
        "Strong answers respect seasonality, include real-world diversity in the pilot, embed human change management alongside data checks, and define wave-exit stability criteria.",
      bad:
        "Weak answers propose a single big-bang weekend switchover, pick only the easiest headquarters office for the pilot, or skip post-wave stabilization windows.",
    },
  },
  {
    id: "projm-p1-24",
    role: "project_manager",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Within a single 72-hour release window, three tightly coupled changes must succeed: (1) a backwards-incompatible backend database migration, (2) a partner webhook API version cutover affecting 30 enterprise integrations, and (3) a mobile app update gated by external App Store/Play Store review.",
    prompt:
      "Assess this coupled release risk and design a safer execution sequence: identify the failure modes of the 72-hour window, propose how to decouple the steps (feature flags, versioning, phased app rollout), and define your concrete stop/rollback decision points.",
    feedback: {
      recommended:
        "Challenge the 72-hour big-bang premise immediately. App store review latency is outside your control, and a backwards-incompatible schema change eliminates clean rollback. Decouple using expand-and-contract DB migrations (additive first, destructive later), run dual webhook versions with partner migration deadlines, ship the mobile client backward-compatible behind feature flags weeks earlier, and set hard go/no-go checkpoints (e.g., store approval confirmed before cutover, canary error rate <0.5%, instant flag kill-switch).",
      good:
        "Excellent responses eliminate external-review timing dependencies from the critical cutover path, preserve fast rollback at every step, and define explicit numeric abort criteria.",
      bad:
        "Risky plans accept the coupled 72-hour window with only a 'hope app review clears on time' assumption or lack a viable rollback once destructive migrations run.",
    },
  },
  {
    id: "projm-p1-25",
    role: "project_manager",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Two weeks after locking release scope, a customer advisory board champion warns your account exec that they will not renew a $250k annual contract in 5 weeks unless bulk CSV import ships before their renewal date. The feature was previously planned for Q+1 and requires 3 weeks of engineering work.",
    prompt: "How do you drive this decision?",
    options: [
      {
        id: "a",
        label:
          "Pull engineers off core release stability work immediately because $250k is on the line.",
      },
      {
        id: "b",
        label:
          "Verify whether the gap is a true renewal blocker, explore a lower-cost bridge (e.g., white-glove CSM import service using internal scripts) vs. pulling in the MVP feature, and put the trade-off in front of Product and Exec Sponsors.",
      },
      {
        id: "c",
        label:
          "Decline the request automatically because scope freeze applies identically to all customers.",
      },
    ],
    feedback: {
      recommended:
        "Option B: separate the customer's actual business need (getting their data loaded before renewal) from the requested software solution (building full self-service UI in 3 weeks), then compare bridge cost vs. roadmap displacement with the right decision-makers.",
      good:
        "Creative interim solutions often protect major ARR renewals without derailing the broader platform roadmap.",
      bad:
        "Knee-jerk roadmap hijacks train sales to escalate everything as an emergency; blind inflexibility risks losing high-value renewals needlessly.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Immediately divert engineers to build full CSV import",
          good: "Directly addresses the customer's requested feature.",
          bad: "Rushes unvalidated code, delays other customers' committed work, and rewards late escalations.",
        },
        {
          optionId: "b",
          label: "Validate the blocker and compare white-glove bridge vs. MVP build",
          good: "Often solves the renewal need in days instead of weeks while keeping strategic trade-offs explicit.",
          bad: "Requires rapid coordination between Account Management, CS, Product, and Engineering.",
        },
        {
          optionId: "c",
          label: "Refuse automatically under scope freeze",
          good: "Preserves total roadmap predictability.",
          bad: "Risks losing $250k ARR when a low-effort manual onboarding bridge might have saved the account.",
        },
      ],
    },
  },
  {
    id: "projm-p1-26",
    role: "project_manager",
    theme: "leadership",
    format: "yes_no",
    context:
      "Your core delivery team has worked three consecutive Saturdays to hit an internal executive demo milestone. Fatigue is visible—bug rates spiked 25% this week and two senior engineers mentioned postponing personal plans. A director asks you to authorize a fourth Saturday sprint to keep the presentation slide deck green.",
    prompt: "Would you authorize a fourth consecutive weekend crunch for an internal demo?",
    feedback: {
      recommended:
        "No. Sustained crunch degrades code quality, accelerates attrition, and hides unrealistic planning behind unpaid heroics—especially for an internal demo where scope can be trimmed or demonstrated with targeted workflows.",
      good:
        "Pushing back with data (rising defect rate, burnout signal) and offering a focused demo scope protects long-term delivery capacity and team trust.",
      bad:
        "Normalizing weekend marathons for slide decks destroys sustainable pace and guarantees slower output and attrition in the following quarters.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — push one more Saturday to keep the demo deck green",
          good: "Gives executives the polished presentation they expected on Monday.",
          bad: "Compounds defect rates, damages morale, and risks losing senior talent shortly after the demo.",
        },
        {
          optionId: "no",
          label: "No — decline the fourth weekend, trim demo scope, and recover pace",
          good: "Protects team sustainability, addresses rising bug trends, and resets expectations around realistic capacity.",
          bad: "Requires a candid conversation with the director explaining what will be shown live vs. stubbed.",
        },
      ],
    },
  },
];
