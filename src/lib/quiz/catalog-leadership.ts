import type { QuizDefinition } from "@/types/quiz";

export const LEADERSHIP_QUIZZES: QuizDefinition[] = [
  {
    id: "role-it-manager",
    role: "it_manager",
    title: "IT Manager",
    description:
      "Lead engineering teams through conflict, workload balance, mentoring, and sustainable delivery.",
    questions: [
      {
        id: "itm-q1-leadership",
        role: "it_manager",
        theme: "leadership",
        format: "single_choice",
        context:
          "Two senior engineers have been openly clashing in code reviews, slowing down the squad and making junior members hesitant to speak up.",
        prompt: "What is your best first leadership step?",
        options: [
          { id: "a", label: "Publicly reprimand both of them in the next team retro so everyone knows the rules." },
          { id: "b", label: "Hold private 1-on-1s to hear each perspective, then facilitate a focused alignment conversation with clear review norms." },
          { id: "c", label: "Split them onto separate repos immediately so they never have to interact again." },
        ],
        feedback: {
          recommended:
            "Option B: addressing conflict privately with empathy and resetting shared team norms solves the root behavior while protecting psychological safety.",
          good:
            "Private listening followed by clear behavioral expectations models calm, accountable leadership.",
          bad:
            "Public shaming destroys trust; avoiding the issue by splitting repos hides the friction and creates silos.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Publicly reprimand in retro",
              good: "Signals immediately that hostility won't be ignored.",
              bad: "Deepens defensiveness and makes junior members even less likely to speak up.",
            },
            {
              optionId: "b",
              label: "Private 1-on-1s + reset review norms",
              good: "Addresses root causes respectfully and sets durable expectations for the whole team.",
              bad: "Takes more emotional energy and active follow-through from the manager.",
            },
            {
              optionId: "c",
              label: "Split them into separate repos",
              good: "Stops day-to-day friction quickly.",
              bad: "Creates knowledge silos and leaves interpersonal habits unresolved.",
            },
          ],
        },
      },
      {
        id: "itm-q2-resource-allocation",
        role: "it_manager",
        theme: "resource_allocation",
        format: "yes_no",
        context:
          "Your team has missed two sprints in a row because of unplanned support interrupts. Leadership now asks them to commit to a larger roadmap feature.",
        prompt: "Would you accept the larger commitment without first carving out capacity or negotiating scope?",
        feedback: {
          recommended:
            "No — saying yes to unfeasible scope erodes predictability and accelerates burnout. Show the actual interrupt data and negotiate either dedicated support rotation or reduced scope.",
          good:
            "Honest capacity forecasting builds long-term trust with both your team and executive stakeholders.",
          bad:
            "Overcommitting repeatedly guarantees missed dates, rushed quality, and attrition.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — accept the commitment as asked",
              good: "Avoids an uncomfortable negotiation right now.",
              bad: "Sets the team up for a third consecutive miss and burns out top performers.",
            },
            {
              optionId: "no",
              label: "No — negotiate scope or interrupt buffer",
              good: "Protects delivery credibility and team sustainability with real data.",
              bad: "Requires clear framing so leadership sees options rather than a flat refusal.",
            },
          ],
        },
      },
      {
        id: "itm-q3-situational",
        role: "it_manager",
        theme: "situational",
        format: "short_text",
        context:
          "A high-performing engineer quietly tells you they feel unchallenged and are considering interviewing elsewhere.",
        prompt: "In one or two sentences, what principle guides your immediate response?",
        feedback: {
          recommended:
            "Listen first without getting defensive, thank them for the honesty, and co-create a concrete growth opportunity (ownership, mentoring, or architecture scope) within a realistic timeline.",
          good:
            "Proactive career sponsorship retains strong talent far better than reactive counteroffers.",
          bad:
            "Making vague promises ('we'll look at it next quarter') speeds up their departure.",
        },
      },
      {
        id: "itm-q4-evaluation",
        role: "it_manager",
        theme: "evaluation",
        format: "long_text",
        context:
          "Output (lines of code and tickets closed) jumped after introducing individual velocity rankings, yet bug rates climbed and collaboration stalled.",
        prompt: "How would you evaluate what went wrong and redesign how team health and performance are measured?",
        feedback: {
          recommended:
            "Goodhart's Law took hold: individual ticket rankings reward gaming metrics over helping teammates or protecting quality. Replace them with balanced team-level outcomes — delivery predictability, defect/escaped-bug rate, review turnaround, and qualitative team health.",
          good:
            "Measuring shared outcomes encourages mentoring, code quality, and sustainable speed.",
          bad:
            "Comparing individuals by raw ticket volume incentivizes shallow work and hoarding easy tasks.",
        },
      },
    ],
  },
  {
    id: "role-it-product-manager",
    role: "it_product_manager",
    title: "IT Product Manager",
    description:
      "Weigh customer demand, discovery evidence, roadmap trade-offs, and measurable product outcomes.",
    questions: [
      {
        id: "pm-q1-decision-making",
        role: "it_product_manager",
        theme: "decision_making",
        format: "single_choice",
        context:
          "Your largest enterprise customer threatens to churn unless a niche workflow feature is built next sprint. Meanwhile, analytics show 70% of new users struggle during onboarding.",
        prompt: "Which path would you choose for the next sprint?",
        options: [
          { id: "a", label: "Commit fully to the enterprise feature to protect immediate ARR." },
          { id: "b", label: "Prioritize onboarding fixes to strengthen growth and retention across all customers." },
          { id: "c", label: "Negotiate a scoped workaround/timeline with the enterprise sponsor while fixing the top onboarding drop-off." },
        ],
        feedback: {
          recommended:
            "Option C: pairs commercial pragmatism with strategic growth — showing the enterprise customer a concrete path while unblocking the funnel for 70% of new users.",
          good:
            "Balancing short-term revenue retention with systemic product health protects both quarters.",
          bad:
            "Blindly chasing single-customer requests turns the product into custom consulting; ignoring a top renewal blindly risks sudden revenue loss.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Build only the enterprise feature",
              good: "Reduces immediate churn risk for the biggest account.",
              bad: "Leaves the core onboarding leak bleeding for every new signup.",
            },
            {
              optionId: "b",
              label: "Fix only onboarding",
              good: "Maximizes leverage across the broadest user base.",
              bad: "Risks losing a flagship revenue account if no communication bridge exists.",
            },
            {
              optionId: "c",
              label: "Scoped enterprise workaround + top onboarding fix",
              good: "Protects both renewal trust and acquisition growth without thrashing the team.",
              bad: "Requires crisp stakeholder negotiation and strict scope discipline so neither half bloats.",
            },
          ],
        },
      },
      {
        id: "pm-q2-trade-off",
        role: "it_product_manager",
        theme: "trade_off",
        format: "yes_no",
        context:
          "An executive insists on building a complex dashboard feature because 'a competitor just launched one', without any user interviews or usage data confirming our customers want it.",
        prompt: "Would you skip discovery and commit engineering directly to building the full feature?",
        feedback: {
          recommended:
            "No — feature parity driven by fear wastes expensive engineering cycles. Run a fast, low-cost validation (interviews or clickable prototype) first to confirm real customer value.",
          good:
            "Outcome-focused discovery keeps the roadmap tied to customer problems rather than competitor checklists.",
          bad:
            "Building unvalidated parity features bloats the product and lowers focus on your actual differentiators.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — build immediately for parity",
              good: "Avoids short-term disagreement with the executive.",
              bad: "High chance of shipping an unused feature that still needs maintenance.",
            },
            {
              optionId: "no",
              label: "No — run lightweight validation first",
              good: "De-risks investment and reveals what customers actually need before writing production code.",
              bad: "Requires framing discovery as speed-to-value rather than stalling.",
            },
          ],
        },
      },
      {
        id: "pm-q3-prioritization",
        role: "it_product_manager",
        theme: "prioritization",
        format: "short_text",
        context:
          "Three stakeholders submit urgent roadmap ideas at the same time: a compliance export, a conversion boost experiment, and a dark-mode polish pass.",
        prompt: "What single prioritization framework or lens would you use to rank them?",
        feedback: {
          recommended:
            "Use impact vs. effort adjusted for urgency/risk (e.g., RICE or Cost of Delay) — ensuring hard compliance deadlines are weighed alongside measurable user impact.",
          good:
            "Transparent criteria turn emotional stakeholder debates into shared trade-off conversations.",
          bad:
            "Prioritizing by the loudest voice undermines roadmap credibility.",
        },
      },
      {
        id: "pm-q4-evaluation",
        role: "it_product_manager",
        theme: "evaluation",
        format: "long_text",
        context:
          "You shipped a guided onboarding flow two weeks ago. Completion rate rose from 42% to 68%, but 30-day retention has barely moved yet.",
        prompt: "How would you interpret this signal and decide what to measure or test next?",
        feedback: {
          recommended:
            "First confirm whether 30 days have fully matured for the new cohort. Next, inspect the activation milestone between 'completed onboarding' and 'habitual repeat value' — users may finish the checklist without reaching the real aha moment.",
          good:
            "Separating vanity completion from genuine activation/retention prevents declaring victory too early.",
          bad:
            "Ripping out or over-iterating the onboarding flow before cohorts mature risks chasing noise.",
        },
      },
    ],
  },
  {
    id: "role-ceo",
    role: "ceo",
    title: "CEO (Chief Executive Officer)",
    description:
      "Make company-level capital allocation, culture, strategic focus, and stakeholder alignment decisions.",
    questions: [
      {
        id: "ceo-q1-resource-allocation",
        role: "ceo",
        theme: "resource_allocation",
        format: "single_choice",
        context:
          "Unexpected budget savings leave you with enough runway to fund exactly one major initiative for the next two quarters.",
        prompt: "Where would you allocate that extra capacity?",
        options: [
          { id: "a", label: "Expand sales and go-to-market to capture market share faster." },
          { id: "b", label: "Invest in core R&D and platform reliability to lower future operating costs." },
          { id: "c", label: "Keep it as a strategic cash buffer to reduce downside risk in an uncertain market." },
        ],
        feedback: {
          recommended:
            "Choose based on your binding constraint: if pipeline is strong but churn/downtime hurts, pick B; if retention is great and market timing is wide open, pick A; if macro visibility is weak, pick C.",
          good:
            "Linking capital allocation directly to the company's single biggest bottleneck avoids spreading bets too thin.",
          bad:
            "Funding initiatives by habit instead of current constraint wastes precious runway.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Expand sales & GTM",
              good: "Accelerates top-line growth when product-market fit and retention are already proven.",
              bad: "Burns cash fast if churn is still high or onboarding cannot keep up.",
            },
            {
              optionId: "b",
              label: "Invest in core R&D & reliability",
              good: "Strengthens unit economics, customer trust, and long-term shipping velocity.",
              bad: "Slower immediate revenue lift compared to direct sales expansion.",
            },
            {
              optionId: "c",
              label: "Keep as strategic cash buffer",
              good: "Buys optionality, negotiation power, and survival margin during downturns.",
              bad: "Opportunity cost if competitors aggressively capture the market while you wait.",
            },
          ],
        },
      },
      {
        id: "ceo-q2-strategic-thinking",
        role: "ceo",
        theme: "strategic_thinking",
        format: "yes_no",
        context:
          "A large customer offers a lucrative custom contract that covers 20% of next year's revenue target, but requires building features far outside your core product vision.",
        prompt: "Would you accept the contract as-is to hit the annual revenue number?",
        feedback: {
          recommended:
            "Usually No unless survival depends on it — off-strategy revenue creates massive hidden support/R&D drag that slows your core product and hurts valuation long term.",
          good:
            "Protecting strategic focus lets a smaller team outperform bloated competitors.",
          bad:
            "Chasing distracting revenue turns a scalable product company into a bespoke agency.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — take the revenue",
              good: "Immediate cash flow and an easier board update this year.",
              bad: "Pulls engineering off the core roadmap and risks customer concentration.",
            },
            {
              optionId: "no",
              label: "No — stay focused on core vision",
              good: "Preserves product clarity, repeatable sales, and team focus.",
              bad: "Creates a short-term revenue gap that sales must fill with aligned customers.",
            },
          ],
        },
      },
      {
        id: "ceo-q3-leadership",
        role: "ceo",
        theme: "leadership",
        format: "short_text",
        context:
          "Morale dips after a tough quarter with missed targets, and rumors start circulating about the company's direction.",
        prompt: "What single communication habit matters most from the CEO right now?",
        feedback: {
          recommended:
            "Radical clarity with honesty: share what happened, what is staying constant, what is changing, and how everyone can measure progress over the next 90 days.",
          good:
            "Consistent, grounded candor eliminates rumor vacuums and keeps teams focused on execution.",
          bad:
            "Over-spinning bad news destroys credibility; disappearing leaves people fearing the worst.",
        },
      },
      {
        id: "ceo-q4-evaluation",
        role: "ceo",
        theme: "evaluation",
        format: "long_text",
        context:
          "The company just missed its aggressive annual growth goal (grew 45% instead of 70%), yet net retention hit an all-time high and burn dropped by half.",
        prompt: "How would you evaluate the year with your board and leadership team?",
        feedback: {
          recommended:
            "Acknowledge the top-line miss candidly without sugarcoating, explain the external/internal drivers, highlight the durable fundamentals (high retention + improved capital efficiency), and adjust next year's investment plan from a position of strength.",
          good:
            "Balanced executive framing distinguishes healthy unit economics from vanity growth targets.",
          bad:
            "Fixating only on the missed 70% can trigger reckless spending or panic cuts despite strong fundamentals.",
        },
      },
    ],
  },
  {
    id: "role-cto",
    role: "cto",
    title: "CTO (Chief Technology Officer)",
    description:
      "Guide architecture strategy, build-vs-buy decisions, cloud economics, and long-term engineering leverage.",
    questions: [
      {
        id: "cto-q1-strategic-thinking",
        role: "cto",
        theme: "strategic_thinking",
        format: "single_choice",
        context:
          "Your core monolith still delivers revenue reliably, yet hiring is getting harder and feature velocity slowed 30% over two years.",
        prompt: "Which 24-month architecture direction is strongest?",
        options: [
          { id: "a", label: "Freeze feature work for 9 months to rewrite everything into microservices from scratch." },
          { id: "b", label: "Incrementally modernize the highest-churn boundaries (strangler pattern) while improving tests and CI speed." },
          { id: "c", label: "Ignore the slowdown and keep patching the monolith indefinitely." },
        ],
        feedback: {
          recommended:
            "Option B: incremental modernization protects live revenue while steadily removing the biggest velocity bottlenecks and lowering migration risk.",
          good:
            "Pairing architectural evolution with continuous business delivery sustains trust with the CEO and customers.",
          bad:
            "Big-bang rewrites routinely slip, freeze market momentum, and recreate old bugs in a new stack.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Big-bang rewrite freeze",
              good: "Clean slate theoretically free of legacy quirks.",
              bad: "Very high execution risk and stalls business growth while competitors move forward.",
            },
            {
              optionId: "b",
              label: "Incremental strangler modernization",
              good: "Continuous value delivery, lower risk, and measurable velocity gains every quarter.",
              bad: "Requires discipline to keep transition seams clean instead of leaving half-migrations behind.",
            },
            {
              optionId: "c",
              label: "Do nothing indefinitely",
              good: "Zero migration effort this quarter.",
              bad: "Velocity keeps decaying and attrition rises as the codebase becomes harder to maintain.",
            },
          ],
        },
      },
      {
        id: "cto-q2-trade-off",
        role: "cto",
        theme: "trade_off",
        format: "yes_no",
        context:
          "A team proposes building an internal auth and billing engine from scratch instead of using a mature managed provider because it might save SaaS fees in three years.",
        prompt: "Would you approve building non-differentiating infrastructure in-house right now?",
        feedback: {
          recommended:
            "No — unless auth/billing is your core competitive advantage, buying lets engineers focus on customer-differentiating product work while offloading security compliance and edge cases.",
          good:
            "Accounting for total cost of ownership (engineer salaries + security risk + maintenance) makes build-vs-buy realistic.",
          bad:
            "Underestimating ongoing maintenance turns 'free internal tools' into permanent engineering drag.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — build in-house",
              good: "Full control and zero vendor lock-in.",
              bad: "Heavy security/compliance liability and diverts scarce engineers from core product differentiation.",
            },
            {
              optionId: "no",
              label: "No — use a mature managed provider",
              good: "Faster time to market, battle-tested security, and focused engineering capacity.",
              bad: "Ongoing subscription cost and modest vendor dependency to manage.",
            },
          ],
        },
      },
      {
        id: "cto-q3-risk-assessment",
        role: "cto",
        theme: "risk_assessment",
        format: "short_text",
        context:
          "An AI coding assistant boosts PR volume by 40%, and security leadership asks whether risk has also risen.",
        prompt: "What single guardrail would you mandate across every engineering team?",
        feedback: {
          recommended:
            "Mandatory human review paired with automated security/SAST/dependency scanning and passing behavioral tests — speed of code generation never replaces verification.",
          good:
            "Automated guardrails let teams capture productivity gains safely without slowing innovation.",
          bad:
            "Banning tools entirely sacrifices leverage; rubber-stamping AI diffs increases subtle defects and supply-chain risk.",
        },
      },
      {
        id: "cto-q4-evaluation",
        role: "cto",
        theme: "evaluation",
        format: "long_text",
        context:
          "Six months after migrating several services to a new cloud platform, developer satisfaction is higher, deployment frequency doubled, and monthly infrastructure spend increased by 22%.",
        prompt: "How would you evaluate whether this migration was a success, and what signals would change your conclusion?",
        feedback: {
          recommended:
            "Weigh the 22% infra increase against engineering throughput, reliability (MTTR/uptime), and revenue enabled per engineer. If cost-per-transaction is shrinking or developer speed unlocked major deals, it's a win; if spend grows faster than usage with no reliability gain, launch a FinOps optimization pass.",
          good:
            "Tying infrastructure cost to unit economics and business outcomes turns tech debate into executive strategy.",
          bad:
            "Judging cloud migrations purely on raw monthly bill ignores engineering velocity and downtime savings.",
        },
      },
    ],
  },
  {
    id: "role-it-operations-manager",
    role: "it_operations_manager",
    title: "IT Operations Manager",
    description:
      "Protect uptime, maintenance windows, disaster recovery readiness, vendor SLAs, and operational clarity.",
    questions: [
      {
        id: "ops-q1-risk-assessment",
        role: "it_operations_manager",
        theme: "risk_assessment",
        format: "yes_no",
        context:
          "A critical vendor offers a major patch that fixes two moderate security advisories, but your staging environment cannot replicate the production network topology.",
        prompt: "Would you approve deploying the patch to production during this weekend's maintenance window anyway?",
        feedback: {
          recommended:
            "Usually No for moderate advisories — validate the patch on a canary node or replica topology with a tested rollback plan first, unless the advisories are actively exploited.",
          good:
            "Weighing exploit likelihood against untested production-outage risk keeps changes balanced.",
          bad:
            "Applying untested major patches blindly can create a self-inflicted outage worse than the moderate advisory.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — deploy this weekend anyway",
              good: "Closes the two moderate advisories immediately.",
              bad: "High outage risk without parity testing or verified rollback behavior.",
            },
            {
              optionId: "no",
              label: "No — canary/validate and verify rollback first",
              good: "Minimizes surprise downtime while planning a safe, staged rollout.",
              bad: "Leaves the moderate advisories open briefly until validation finishes.",
            },
          ],
        },
      },
      {
        id: "ops-q2-decision-making",
        role: "it_operations_manager",
        theme: "decision_making",
        format: "single_choice",
        context:
          "Your quarterly disaster recovery (DR) drill is coming up, and a busy department asks to cancel it so staff aren't interrupted for two hours.",
        prompt: "How do you respond?",
        options: [
          { id: "a", label: "Cancel the drill until next year to avoid bothering the department." },
          { id: "b", label: "Keep the drill on the calendar (or adjust the exact time window) because untested backups are not real backups." },
          { id: "c", label: "Mark the DR drill as 'completed' by reading through the checklist PDF." },
        ],
        feedback: {
          recommended:
            "Option B: reschedule the exact slot if helpful, but actually run the restore test. Discovering broken backups during a real outage is catastrophic.",
          good:
            "Hands-on DR verification guarantees recovery time objectives (RTO) hold under pressure.",
          bad:
            "Skipping or paper-reviewing DR drills gives false confidence until a real crisis strikes.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Cancel until next year",
              good: "Avoids short-term scheduling friction.",
              bad: "Leaves unseen backup/config gaps unverified for a full year.",
            },
            {
              optionId: "b",
              label: "Run the drill (flexible window)",
              good: "Proves backups, runbooks, and team roles actually work end to end.",
              bad: "Requires clear communication so teams plan around the short window.",
            },
            {
              optionId: "c",
              label: "Paper-review the PDF checklist",
              good: "Zero disruption to live operations.",
              bad: "Cannot detect corrupted snapshots, expired credentials, or missing permissions.",
            },
          ],
        },
      },
      {
        id: "ops-q3-prioritization",
        role: "it_operations_manager",
        theme: "prioritization",
        format: "short_text",
        context:
          "During a regional ISP outage, executives ask for ETAs every 10 minutes while engineers are actively failing over to the backup link.",
        prompt: "How do you protect engineers while keeping stakeholders informed?",
        feedback: {
          recommended:
            "Assign a dedicated incident communications lead to post structured updates on a fixed cadence (e.g., every 15 minutes) so responders stay focused on recovery.",
          good:
            "Separating technical response from stakeholder updates cuts MTTR and lowers panic.",
          bad:
            "Letting executives ping engineers directly causes context switching and lengthens the outage.",
        },
      },
      {
        id: "ops-q4-problem-solving",
        role: "it_operations_manager",
        theme: "problem_solving",
        format: "long_text",
        context:
          "A critical SaaS vendor misses its 99.9% uptime SLA for the third straight month, causing recurring disruption to your operations team.",
        prompt: "Outline the steps you would take to manage the vendor relationship and protect business continuity.",
        feedback: {
          recommended:
            "Gather exact incident/uptime logs, escalate formally in a QBR with service-credit/remediation demands and concrete deadlines, build an operational fallback or manual runbook, and evaluate backup vendors if reliability doesn't recover.",
          good:
            "Evidence-backed escalation plus continuity planning turns frustration into leverage.",
          bad:
            "Complaining informally without data or exit options leaves operations trapped in recurring downtime.",
        },
      },
    ],
  },
  {
    id: "role-project-manager",
    role: "project_manager",
    title: "Project Manager",
    description:
      "Balance scope, timelines, cross-team dependencies, stakeholder alignment, and risk communication.",
    questions: [
      {
        id: "projm-q1-prioritization",
        role: "project_manager",
        theme: "prioritization",
        format: "short_text",
        context:
          "Midway through a fixed-deadline migration project, scope creep adds three stakeholder requests, and the team can only realistically absorb one.",
        prompt: "What single criterion would you use to decide which request makes the cut?",
        feedback: {
          recommended:
            "Select the request with the highest critical-path impact or mandatory launch/compliance requirement — defer everything else explicitly to Phase 2.",
          good:
            "Explicit trade-offs keep fixed deadlines credible without silently sacrificing quality.",
          bad:
            "Trying to squeeze in all three guarantees slipped dates and exhausted teams.",
        },
      },
      {
        id: "projm-q2-situational",
        role: "project_manager",
        theme: "situational",
        format: "single_choice",
        context:
          "Two weeks before launch, a dependency team tells you their API won't be ready on time, slipping the critical path by 10 days.",
        prompt: "What is your best next move?",
        options: [
          { id: "a", label: "Keep the status green for another week hoping the dependency team catches up." },
          { id: "b", label: "Escalate immediately to yellow/red with clear options: descope the dependent flow, stub a fallback, or adjust the launch date." },
          { id: "c", label: "Ask your team to work weekends to absorb the gap without telling stakeholders." },
        ],
        feedback: {
          recommended:
            "Option B: early transparent escalation with concrete options gives sponsors time to make smart trade-offs instead of facing a surprise launch failure.",
          good:
            "Raising truthful status early protects project credibility and gives leadership real levers.",
          bad:
            "Hiding bad news ('watermelon reporting': green outside, red inside) guarantees painful last-minute surprises.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Keep status green and hope",
              good: "Avoids an awkward status update today.",
              bad: "Destroys stakeholder trust when the slip becomes unavoidable at launch.",
            },
            {
              optionId: "b",
              label: "Escalate early with options",
              good: "Enables calm decisions on descoping, workarounds, or revised timelines.",
              bad: "Requires short-term transparency and alignment effort across sponsors.",
            },
            {
              optionId: "c",
              label: "Demand silent weekend crunch",
              good: "Shows willingness to push.",
              bad: "Doesn't fix an external API blocker and rapidly burns out your own team.",
            },
          ],
        },
      },
      {
        id: "projm-q3-decision-making",
        role: "project_manager",
        theme: "decision_making",
        format: "yes_no",
        context:
          "A stakeholder asks to bypass the agreed change-request review because 'it's just a tiny tweak to the requirements'.",
        prompt: "Would you approve skipping impact assessment and change tracking?",
        feedback: {
          recommended:
            "No — lightweight tracking takes only minutes, surfaces hidden dependencies or test impacts, and prevents silent scope creep from derailing the schedule.",
          good:
            "Consistent change control keeps everyone aligned on what is actually in scope.",
          bad:
            "Allowing informal 'tiny tweaks' accumulates into unbudgeted delays and missed QA coverage.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — skip impact assessment",
              good: "Feels nimble in the moment.",
              bad: "Creates undocumented scope drift and surprise ripple effects later.",
            },
            {
              optionId: "no",
              label: "No — run a quick impact check",
              good: "Catches hidden cost/test impacts fast while keeping the change log honest.",
              bad: "Adds a brief pause before execution (keep it lightweight so it isn't bureaucratic).",
            },
          ],
        },
      },
      {
        id: "projm-q4-strategic-thinking",
        role: "project_manager",
        theme: "strategic_thinking",
        format: "long_text",
        context:
          "A cross-functional initiative spans Engineering, Legal, Marketing, and Support — each with slightly different goals and definitions of 'done'.",
        prompt: "How would you align all four teams early so execution runs smoothly without constant status meetings?",
        feedback: {
          recommended:
            "Co-author a single one-page charter defining shared launch outcomes, clear RACI ownership, explicit milestones, key risks, and async written updates — reserving live meetings only for blockers and decisions.",
          good:
            "Clear written ownership reduces meeting sprawl and keeps every function moving in sync.",
          bad:
            "Relying on fragmented chat threads and recurring status calls hides misaligned expectations until launch week.",
        },
      },
    ],
  },
];
