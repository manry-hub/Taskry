import type { QuizQuestion } from "@/types/quiz";

export const CEO_PART1: QuizQuestion[] = [
  {
    id: "ceo-p1-01",
    role: "ceo",
    theme: "situational",
    format: "single_choice",
    context:
      "Forty-eight hours before a quarterly board meeting, your CFO discovers that enterprise renewal expansion was over-forecast by 19% due to two delayed multi-year expansions. The pre-read deck already went out last week.",
    prompt: "How do you handle the board update?",
    options: [
      {
        id: "a",
        label:
          "Wait until the live meeting to mention the shortfall casually as part of the Q&A if directors ask about net retention.",
      },
      {
        id: "b",
        label:
          "Send a concise written addendum before the meeting outlining the corrected number, root cause, cash impact, and updated recovery plan.",
      },
      {
        id: "c",
        label:
          "Keep the original forecast in the deck and push sales to pull forward next quarter's deals to close the gap retroactively.",
      },
    ],
    feedback: {
      recommended:
        "Option B: bad news ages poorly with boards. A proactive addendum preserves credibility, shifts the live meeting from shock to problem-solving, and shows firm command of the numbers.",
      good:
        "Delivering corrected facts early with root cause and a clear action plan turns a forecasting miss into evidence of disciplined governance.",
      bad:
        "Surprising directors in Q&A or masking misses with pulled-forward revenue erodes board trust far more than the shortfall itself.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Mention it only during live Q&A",
          good: "Avoids sending a second email before the meeting.",
          bad: "Feels evasive and hijacks board time with damage control instead of strategic discussion.",
        },
        {
          optionId: "b",
          label: "Send a proactive written addendum before the meeting",
          good: "Gives directors time to digest the variance and arrive ready to advise on the recovery plan.",
          bad: "Triggers an uncomfortable pre-meeting headline, which is still preferable to a live ambush.",
        },
        {
          optionId: "c",
          label: "Hold the forecast and pull forward next quarter's deals",
          good: "Attempts to protect the headline number temporarily.",
          bad: "Distorts quarterly pipeline health, encourages heavy discounting, and compounds the miss next quarter.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-02",
    role: "ceo",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "You have 11 months of cash runway and net burn is $620k per month. Your VP of Sales asks to double paid-acquisition spend immediately on a new LinkedIn enterprise campaign whose payback period has only been tracked for three weeks.",
    prompt: "Would you approve doubling that paid-acquisition budget right now?",
    feedback: {
      recommended:
        "No. With 11 months of runway, scaling spend ahead of proven payback compresses your margin for error and forces a desperate fundraise if the cohort underperforms.",
      good:
        "Protecting cash until a full payback signal confirms unit economics keeps strategic options open and preserves negotiating leverage.",
      bad:
        "Pouring capital into an unvalidated channel at sub-12-month runway is one of the fastest ways to turn a recoverable plateau into a liquidity crisis.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — double paid spend now to chase faster pipeline",
          good: "Could accelerate top-of-funnel volume if early signals happen to hold up.",
          bad: "Cuts runway sharply on three weeks of noisy data, leaving no cushion if conversion lags.",
        },
        {
          optionId: "no",
          label: "No — cap spend until payback and conversion cohorts mature",
          good: "Preserves runway while allowing a controlled test that generates reliable CAC payback evidence.",
          bad: "Risks slightly slower top-of-funnel ramp if the channel turns out to be an outlier winner.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-03",
    role: "ceo",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Core SMB retention has flattened at 86% annually over the past three quarters. A prominent board advisor urges you to launch a second product for mid-market compliance teams to double your addressable market.",
    prompt:
      "In 2-4 sentences, explain what you would validate or decide before committing engineering capacity to a second product line.",
    feedback: {
      recommended:
        "Diagnose why core retention flattened first—whether from product gaps, onboarding, or customer fit—and verify whether the core business can fund a new bet without starving retention. Only greenlight a second product with dedicated ownership and explicit proof of demand from paying design partners.",
      good:
        "Clear sequencing that stabilizes core retention, separates TAM ambition from actual willingness to pay, and protects team focus.",
      bad:
        "Jumping straight into diversification treats a leaky core product as a market-size problem and splits scarce R&D attention across two half-built bets.",
    },
  },
  {
    id: "ceo-p1-04",
    role: "ceo",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A single legacy logistics customer accounts for 38% of your annual recurring revenue. Ahead of renewal, their procurement team demands a 12-month exclusive pause on selling your core workflow module to any direct competitor, plus dedicated roadmap priority.",
    prompt:
      "Outline how you would assess the concentration risk, negotiate the renewal boundary, and protect the company's long-term enterprise value over the next 18 months.",
    feedback: {
      recommended:
        "Quantify both downside scenarios: losing 38% of ARR vs. capping your addressable market and scaring off investors during diligence. Refuse blanket competitor exclusivity, offer narrow value alternatives (early access, advisory seat, SLA guarantees, or service credits), and launch an aggressive diversification plan with quarterly ARR concentration targets.",
      good:
        "Connects contract terms directly to valuation risk, defines firm walk-away boundaries, and pairs short-term renewal diplomacy with measurable diversification milestones.",
      bad:
        "Signing broad exclusivity to save one renewal locks the business into a single-buyer dependency and turns a revenue risk into an existential strategic ceiling.",
    },
  },
  {
    id: "ceo-p1-05",
    role: "ceo",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your founding VP of Engineering is deeply respected by the team, but the company has grown from 12 to 85 people. Over three consecutive quarters, major releases slipped by six weeks or more, and the VP has resisted hiring experienced engineering managers or introducing delivery metrics.",
    prompt: "What executive decision do you make?",
    options: [
      {
        id: "a",
        label:
          "Leave them in place and hope the next quarter improves once morale recovers from the missed releases.",
      },
      {
        id: "b",
        label:
          "Have a direct, documented conversation outlining the gap, offer a respectful transition to a Principal Architect or advisor role, and recruit a VP of Engineering who has scaled a 100+ org.",
      },
      {
        id: "c",
        label:
          "Secretly begin interviewing external replacements while keeping the founding VP unaware until an offer is signed.",
      },
    ],
    feedback: {
      recommended:
        "Option B: match leadership scope to company stage with candor and dignity. A founding builder can remain extraordinarily valuable in an architecture or advisory role without bottlenecking organizational execution.",
      good:
        "Balances loyalty to early impact with accountability to customers, investors, and the rest of the team who rely on predictable delivery.",
      bad:
        "Ignoring chronic execution gaps burns out high performers, while covertly running a replacement search shatters trust across the entire leadership team when it leaks.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Keep the status quo and hope delivery improves",
          good: "Avoids short-term emotional discomfort and transition friction.",
          bad: "Three slipped quarters indicate a structural scaling mismatch, not temporary bad luck.",
        },
        {
          optionId: "b",
          label: "Address the gap directly and transition to a fitting role while hiring a scaling leader",
          good: "Preserves institutional knowledge and human respect while upgrading execution capacity.",
          bad: "Requires difficult executive coaching conversations and disciplined interim leadership.",
        },
        {
          optionId: "c",
          label: "Run a covert replacement search without telling them",
          good: "Minimizes the chance of a leadership vacuum before a successor signs.",
          bad: "Damages credibility and psychological safety if discovered by candidates or internal staff.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-06",
    role: "ceo",
    theme: "leadership",
    format: "yes_no",
    context:
      "Your highest-grossing enterprise account executive closes twice the revenue of any peer, but routinely belittles customer success and product managers in public Slack channels. Two strong mid-level employees just cited this behavior in exit interviews.",
    prompt: "Would you retain this top producer without formal consequences as long as they keep hitting quota?",
    feedback: {
      recommended:
        "No. Tolerating toxic behavior from a high performer signals that revenue overrides values, drives out capable builders, and creates a hidden attrition tax that far exceeds one quota.",
      good:
        "Enforcing behavioral standards equally across top performers protects team morale, retention, and the credibility of leadership values.",
      bad:
        "Giving a star seller immunity teaches the entire company that rules are optional for favorites and accelerates costly turnover.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — protect the revenue and overlook the behavior",
          good: "Preserves short-term bookings momentum with minimal immediate quota risk.",
          bad: "Normalizes hostility, weakens management authority, and costs more in senior attrition.",
        },
        {
          optionId: "no",
          label: "No — issue clear performance-and-behavior boundaries with termination on repeat",
          good: "Reinforces cultural integrity and stops avoidable attrition in product and support.",
          bad: "Carries short-term risk of losing a big book of business if the AE leaves or is let go.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-07",
    role: "ceo",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "After an unexpectedly strong quarter, you have $4M in excess cash above your operating plan. Engineering wants $4M to retire legacy infrastructure debt, Sales wants $4M to open three regional pods, and your CFO recommends holding it in treasury reserves.",
    prompt:
      "In 2-4 sentences, describe how you would allocate that $4M and the criteria you would use to decide.",
    feedback: {
      recommended:
        "Split capital intentionally against the highest bottleneck to durable growth rather than defaulting to whoever lobbies loudest—for instance, reserving a meaningful buffer for downside protection, funding the highest-ROI slice of reliability work that blocks enterprise deals, and releasing phased sales headcount only as current pods clear quota attainment gates.",
      good:
        "Uses milestone-gated allocation and preserves optionality while aligning engineering, sales, and finance around measurable ROI.",
      bad:
        "Handing the entire windfall to one department without payback gates either wastes capital on premature scaling or leaves competitive momentum on the table.",
    },
  },
  {
    id: "ceo-p1-08",
    role: "ceo",
    theme: "prioritization",
    format: "long_text",
    context:
      "Post-Series B hiring doubled headcount in nine months, leaving overlapping ownership between Platform, Core Product, and Enterprise Solutions. Simple cross-team changes now take three weeks of committee meetings to approve, and customer escalation volume is rising.",
    prompt:
      "Explain how you would prioritize and sequence an organizational restructuring so decision velocity improves without triggering chaos or halting live commitments.",
    feedback: {
      recommended:
        "Start by mapping the single biggest customer-facing bottlenecks and defining clear single-threaded ownership (DRIs) for core workflows before redrawing org charts. Sequence changes in one deliberate announcement with transition dates, explicitly pause low-value internal initiatives during the cutover, and measure recovery via cycle time and escalation resolution within 60 days.",
      good:
        "Focuses on accountability, customer continuity, and clear communication rather than theatrical title shuffling.",
      bad:
        "Running piecemeal reorgs every month or announcing vague matrix changes deepens confusion and prolongs delivery paralysis.",
    },
  },
  {
    id: "ceo-p1-09",
    role: "ceo",
    theme: "trade_off",
    format: "single_choice",
    context:
      "You are 10 months out from a planned Series C fundraise. Moving from flat annual licenses to usage-based pricing could raise long-term net dollar retention above 130%, but it introduces revenue volatility and requires re-educating enterprise buyers.",
    prompt: "How do you approach the pricing transition?",
    options: [
      {
        id: "a",
        label:
          "Force all existing and new customers onto pure usage-based pricing immediately starting next quarter.",
      },
      {
        id: "b",
        label:
          "Introduce a hybrid model (committed annual base plus usage overages) for new cohorts and voluntary renewals while tracking gross margin and predictability before migrating legacy accounts.",
      },
      {
        id: "c",
        label:
          "Postpone all pricing experiments indefinitely until after an IPO or exit so revenue reporting stays untouched.",
      },
    ],
    feedback: {
      recommended:
        "Option B: hybrid pricing captures usage upside without shocking enterprise procurement budgets or wrecking ARR predictability ahead of Series C diligence.",
      good:
        "Tests willingness to pay and billing operations on a bounded cohort while protecting predictable recurring base revenue.",
      bad:
        "An all-at-once switch risks churn and messy comps right before fundraising, while refusing to test leaves major expansion value uncaptured.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Cut over every customer to pure usage pricing immediately",
          good: "Aligns price tightly to consumption quickly with a single billing model.",
          bad: "Triggers renewal pushback and makes quarterly ARR harder to forecast for Series C investors.",
        },
        {
          optionId: "b",
          label: "Roll out a hybrid base-plus-usage model selectively",
          good: "Balances predictable committed revenue with expansion upside and de-risks migration.",
          bad: "Temporarily maintains two pricing motions that billing and sales ops must track cleanly.",
        },
        {
          optionId: "c",
          label: "Delay pricing evolution indefinitely",
          good: "Avoids short-term sales friction and reporting complexity.",
          bad: "Under-monetizes power users and forfeits a compelling net-retention story for investors.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-10",
    role: "ceo",
    theme: "evaluation",
    format: "yes_no",
    context:
      "A much larger cloud vendor offers a flagship co-sell marketplace partnership promising access to 4,000 enterprise accounts. The fine print requires a 24-month exclusivity clause preventing you from integrating with their top two rival clouds.",
    prompt: "Would you sign the partnership with the 24-month exclusivity clause as written?",
    feedback: {
      recommended:
        "No. Giving up multi-cloud flexibility for promised—not guaranteed—distribution hands a giant partner unilateral leverage over your roadmap and exit options.",
      good:
        "Evaluating partnerships on realistic net-new pipeline versus strategic lock-in ensures you never trade core independence for an unenforceable promise.",
      bad:
        "Exclusivity with minimal guaranteed revenue routinely turns into dead distribution that still blocks higher-converting channels.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — sign exclusivity to capture the enterprise co-sell logo",
          good: "Creates instant PR validation and potential access to one partner's field team.",
          bad: "Shuts out customers running rival clouds and leaves you exposed if partner incentives shift.",
        },
        {
          optionId: "no",
          label: "No — reject exclusivity or tie any preferred status to committed revenue minimums",
          good: "Preserves TAM coverage and negotiates accountability into the partnership.",
          bad: "Could slow down initial enthusiasm from the partner's business development team.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-11",
    role: "ceo",
    theme: "situational",
    format: "short_text",
    context:
      "A deployment error in your billing service double-charged 14% of SMB customers during payroll week. Screenshots of overdraft notices are circulating on X and LinkedIn, and support queues have tripled.",
    prompt:
      "In 2-4 sentences, describe your first public and customer communication move as CEO within the next two hours.",
    feedback: {
      recommended:
        "Own the mistake plainly without deflecting blame, state the exact scope and immediate remediation (automatic refunds plus reimbursement of documented bank fees where applicable), share a concrete timeline for updates, and halt outbound marketing or promotional posts until affected customers are made whole.",
      good:
        "Fast, empathetic, and specific accountability that stops rumor amplification and puts customer financial relief ahead of PR spin.",
      bad:
        "Waiting for legal to polish a vague statement—or downplaying overdraft harm—turns a fixable engineering incident into lasting brand damage.",
    },
  },
  {
    id: "ceo-p1-12",
    role: "ceo",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Six months ago you approved European market expansion based on strong inbound interest. Actual costs for GDPR compliance, data residency, localization, and local enterprise sales reps are now tracking 2.4x higher than modeled, while closed-won deals are half of target.",
    prompt:
      "How would you diagnose whether to double down, narrow scope, or pause the European expansion, and what concrete guardrails would govern the next two quarters?",
    feedback: {
      recommended:
        "Separate lagging sales execution from structural market-fit or regulatory drag by auditing win/loss reasons, deal cycles, and gross margin after residency costs. Narrow scope to one beachhead country and ICP where pull is real, freeze additional fixed headcount until a lighthouse cohort closes profitably, and set an explicit exit/pause trigger if milestones are missed.",
      good:
        "Treats international expansion as an evidence-gated investment instead of a sunk-cost ego commitment.",
      bad:
        "Continuing to burn cash across multiple countries solely because you announced the launch multiplies overhead without proving repeatable local demand.",
    },
  },
  {
    id: "ceo-p1-13",
    role: "ceo",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your business is growing 70% YoY and is nine months from cash-flow break-even, with 14 months of cash remaining. An existing investor offers a $10M flat-valuation insider round that adds a 2x participating liquidation preference and full-ratchet anti-dilution.",
    prompt: "How do you evaluate this financing offer?",
    options: [
      {
        id: "a",
        label:
          "Accept immediately to eliminate fundraising distraction and take the extra cash cushion.",
      },
      {
        id: "b",
        label:
          "Reject the punitive preference structure, negotiate clean market terms or a modest convertible note if needed, and run a disciplined path toward break-even leverage.",
      },
      {
        id: "c",
        label:
          "Publicly criticize the investor on social media to attract competing term sheets.",
      },
    ],
    feedback: {
      recommended:
        "Option B: punitive liquidation preferences quietly distort founder, employee, and future-investor economics for years. With 14 months of cash and break-even in sight, you have real leverage to insist on clean terms or decline.",
      good:
        "Protects common shareholders and future fundraiseability while treating investor relationships professionally.",
      bad:
        "Accepting a 2x participating preference out of convenience heavily penalizes modest and mid-sized exits, while airing disputes publicly burns market trust.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Sign the 2x participating flat round immediately",
          good: "Adds immediate cash certainty to the balance sheet.",
          bad: "Creates a severe preference overhang that hurts employees and repels new lead investors.",
        },
        {
          optionId: "b",
          label: "Push back for clean terms while preserving break-even leverage",
          good: "Keeps cap table healthy and proves disciplined capital stewardship.",
          bad: "Requires running a parallel financing check or keeping operating spend tight.",
        },
        {
          optionId: "c",
          label: "Air the term-sheet dispute publicly",
          good: "Generates short-term attention.",
          bad: "Damages credibility with every serious institutional investor watching how you handle conflict.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-14",
    role: "ceo",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A marquee healthcare prospect says they will sign a $600k annual contract this Friday only if you switch on your new AI summarization feature immediately. Legal flags that they have not completed review of the upstream model provider's data-retention and HIPAA/BAA terms.",
    prompt: "Would you enable the AI feature for this customer before legal completes the vendor review?",
    feedback: {
      recommended:
        "No. Sending regulated healthcare data to an unverified upstream AI processor exposes the company to severe contractual, statutory, and reputational liability that dwarfs a single contract.",
      good:
        "Separating commercial urgency from non-negotiable regulatory boundaries protects the whole business and actually builds trust with enterprise buyers.",
      bad:
        "Closing $600k by ignoring BAA/data-retention review creates unbounded breach liability and puts future enterprise sales at risk.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — turn it on now to close the deal before Friday",
          good: "Accelerates immediate booking recognition if no incident occurs.",
          bad: "Risks catastrophic HIPAA/compliance breaches and immediate contract termination.",
        },
        {
          optionId: "no",
          label: "No — close the core platform now and gate AI activation behind completed review",
          good: "Eliminates regulatory exposure while keeping the commercial relationship moving cleanly.",
          bad: "May delay part of the contract value or cause the buyer to pause until clearance arrives.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-15",
    role: "ceo",
    theme: "decision_making",
    format: "short_text",
    context:
      "With five days left in the quarter, your CRO requests approval for 45% multi-year discounts on six late-stage deals so the company can hit its board booking target.",
    prompt:
      "In 2-4 sentences, state whether you approve those discounts, what alternative levers you would consider, and why.",
    feedback: {
      recommended:
        "Decline blanket 45% multi-year discounts. Deep end-of-quarter discounting permanently resets price anchors, damages gross margin and renewal expansion, and trains buyers to stall until day 88; instead, trade smaller time-bound concessions for meaningful value such as upfront annual payment, case-study rights, or phased seat commitments—and explain the honest booking variance to the board.",
      good:
        "Protects long-term unit economics and buyer pricing integrity instead of sacrificing multi-year margin for one quarterly headline.",
      bad:
        "Approving 45% discounts buys a temporary board cheer at the cost of years of suppressed ARR and a broken sales culture.",
    },
  },
  {
    id: "ceo-p1-16",
    role: "ceo",
    theme: "leadership",
    format: "long_text",
    context:
      "Ahead of your annual company kickoff, your CTO and CRO are visibly deadlocked. The CTO argues next year must focus on platform reliability and security certifications, while the CRO insists skipping major new enterprise features will forfeit market share.",
    prompt:
      "Describe how you would facilitate executive alignment, resolve the strategic choice, and present one unified plan to the company.",
    feedback: {
      recommended:
        "Anchor both executives to shared customer evidence: which enterprise deals are actually blocked by security/reliability versus missing features, and what churn risk sits in the current base. Co-design a sequenced, weighted portfolio (e.g., 60/40 split with explicit quarterly gates and clear non-goals), require both leaders to commit publicly under 'disagree and commit,' and reinforce one narrative at kickoff.",
      good:
        "Turns a turf war into an evidence-based portfolio decision and models unified executive leadership to the whole organization.",
      bad:
        "Letting both leaders pitch competing priorities at kickoff confuses every department and guarantees resourcing friction all year.",
    },
  },
  {
    id: "ceo-p1-17",
    role: "ceo",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Macro headwinds cut your YoY revenue growth from 110% to 45%. To reach 24 months of runway without emergency fundraising, you must reduce annual operating burn by 22%.",
    prompt: "Which burn-reduction approach do you execute?",
    options: [
      {
        id: "a",
        label:
          "Trim every department budget by a flat 22% across the board to appear equally fair to every VP.",
      },
      {
        id: "b",
        label:
          "Make one deliberate, strategy-led cut: sunset unprofitable experiments, renegotiate vendor spend, and right-size lower-leverage teams once while protecting core product and top-performing retention capacity.",
      },
      {
        id: "c",
        label:
          "Delay cuts by six months and rely on optimistic pipeline forecasts hoping demand rebounds.",
      },
    ],
    feedback: {
      recommended:
        "Option B: peanut-butter cuts starve winners to subsidize weak bets, while repeated small layoffs destroy morale. One decisive, strategy-aligned reset restores runway and focus.",
      good:
        "Protects the core engine of customer value and avoids putting the team through multiple rounds of uncertainty.",
      bad:
        "Across-the-board cuts weaken your strongest growth levers, and waiting six months narrows every option until cuts become far deeper.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Cut every department flat by 22%",
          good: "Feels politically neutral during executive meetings.",
          bad: "Treats high-margin core engines and speculative experiments as equally expendable.",
        },
        {
          optionId: "b",
          label: "Execute one strategy-led cut protecting core strengths",
          good: "Extends runway decisively while keeping product reliability and retention intact.",
          bad: "Requires tough prioritization conversations with leaders whose areas absorb larger reductions.",
        },
        {
          optionId: "c",
          label: "Defer cuts and hope pipeline rebounds",
          good: "Avoids painful short-term change if a miracle rebound arrives.",
          bad: "Compounds burn and forces much harsher cuts later with far less runway left.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-18",
    role: "ceo",
    theme: "prioritization",
    format: "yes_no",
    context:
      "A Fortune 100 prospect offers a $1.2M paid pilot if your team builds a bespoke on-premise deployment variant within six months. None of your existing customers or target pipeline prospects have asked for on-premise hosting.",
    prompt: "Would you accept the deal and divert core product engineering to build the bespoke on-premise variant?",
    feedback: {
      recommended:
        "No—unless the company is intentionally pivoting to an on-premise enterprise segment. Building and maintaining a one-off fork turns a product company into a custom services shop and drags down velocity for every other customer.",
      good:
        "Testing whether a large logo aligns with repeatable roadmap demand prevents seductive distractions from sabotaging core velocity.",
      bad:
        "Chasing one-off revenue with permanent architectural maintenance costs slows innovation and erodes gross margins over time.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — take the $1.2M and build the bespoke variant",
          good: "Delivers an impressive headline logo and near-term cash.",
          bad: "Creates a permanent maintenance fork that diverts core engineers from scalable SaaS features.",
        },
        {
          optionId: "no",
          label: "No — decline the bespoke fork or offer a cloud-isolated alternative",
          good: "Keeps architecture unified, margins high, and product velocity aimed at the broad market.",
          bad: "Risks walking away from a marquee Fortune 100 logo this year.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-19",
    role: "ceo",
    theme: "trade_off",
    format: "short_text",
    context:
      "Your roadmap urgently needs a workflow automation engine within two quarters to stay competitive. Building it internally will take 10 months and four senior engineers; acquiring a 7-person startup with working tech costs $3.5M in cash and stock.",
    prompt:
      "In 2-4 sentences, explain the core trade-offs you would weigh before choosing build versus buy.",
    feedback: {
      recommended:
        "Weigh true integration cost (rewriting stack, tech debt, security posture, and founder/team retention over 18-24 months) against opportunity cost of lost deals over the 10-month build window. Verify that the acquired team actually wants to stay and that buying accelerates time-to-customer-value rather than adding a messy integration burden.",
      good:
        "Looks beyond headline price and timeline to integration reality, talent retention, and competitive timing.",
      bad:
        "Comparing $3.5M solely against four salaries ignores opportunity cost, integration drag, and the risk that key acquired engineers leave post-close.",
    },
  },
  {
    id: "ceo-p1-20",
    role: "ceo",
    theme: "evaluation",
    format: "long_text",
    context:
      "You are hiring a VP of Product for your 60-person Series B SaaS company. Finalist A spent eight years at a public cloud giant running structured quarterly planning for a 40-person PM org. Finalist B led product at a 15-person vertical startup with deep domain insight but has never managed managers.",
    prompt:
      "Describe the evaluation criteria and reference-check questions you would use to decide which candidate fits your next 24 months.",
    feedback: {
      recommended:
        "Anchor the decision to what breaks first in the next 18-24 months: ambiguity and product discovery versus cross-functional scale and coaching. Probe Finalist A on shipping scrappy v1s without heavyweight committees and enterprise support staff; probe Finalist B on hiring, delegating, and saying no to powerful sales voices. Verify claims through backchannel references focused on real artifacts and missed bets.",
      good:
        "Avoids shiny-logo bias and zero-process bias alike by testing stage fit, manager maturity, and customer-discovery depth.",
      bad:
        "Hiring purely for brand-name pedigree or familiar startup vibes without testing their blind spots frequently causes an executive misfire inside 12 months.",
    },
  },
  {
    id: "ceo-p1-21",
    role: "ceo",
    theme: "situational",
    format: "single_choice",
    context:
      "An anonymous whistleblower report through your HR portal alleges that your newly hired CFO instructed two accountants to recognize $480k of unsigned implementation services revenue in the quarter that just closed.",
    prompt: "What is your immediate first step?",
    options: [
      {
        id: "a",
        label:
          "Ask the CFO privately if the allegation is true and drop the matter if they deny it.",
      },
      {
        id: "b",
        label:
          "Preserve relevant records, inform the Audit Committee chair and outside counsel, and launch an independent review with the CFO recused from the investigation.",
      },
      {
        id: "c",
        label:
          "Forward the anonymous email to the entire finance team to ask who submitted it.",
      },
    ],
    feedback: {
      recommended:
        "Option B: revenue-recognition allegations require independent governance immediately. Recusing the CFO and involving the Audit Committee and counsel protects legal integrity, employees, and the board.",
      good:
        "Demonstrates fiduciary duty, preserves evidence cleanly, and protects whistleblowers from retaliation.",
      bad:
        "Letting the accused executive clear themselves—or trying to unmask the reporter—creates severe legal liability and destroys internal trust.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Let the CFO respond privately and close the report",
          good: "Fast and informal.",
          bad: "A clear conflict of interest that fails basic audit governance and exposes the board.",
        },
        {
          optionId: "b",
          label: "Preserve records and trigger an independent Audit Committee/counsel review",
          good: "Protects financial integrity, board oversight, and whistleblower safety.",
          bad: "Slows normal close workflows temporarily, which is mandatory when fraud is alleged.",
        },
        {
          optionId: "c",
          label: "Forward the report to finance to find the sender",
          good: "None—it violates confidentiality and invites retaliation claims.",
          bad: "Exposes the company to legal sanctions and ensures no one ever reports wrongdoing again.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-22",
    role: "ceo",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Inbound demo requests are at an all-time high, and marketing asks for an extra $250k next quarter to keep scaling top-of-funnel ads. Meanwhile, net dollar retention has slid from 118% to 97% over the last two quarters due to mid-year customer churn.",
    prompt: "Would you approve expanding top-of-funnel ad spend before stabilizing retention?",
    feedback: {
      recommended:
        "No. Pouring more acquisition dollars into a sub-100% net retention funnel accelerates customer churn, burns CAC without compounding value, and erodes company valuation.",
      good:
        "Fixing the leaky bucket first ensures future marketing spend compounds cleanly into durable, high-margin ARR.",
      bad:
        "Masking falling retention with heavier top-of-funnel spend wastes capital and hides the core product or onboarding failure.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — keep scaling ad spend to offset churn with new logos",
          good: "Sustains gross new bookings headlines in the short run.",
          bad: "Builds a treadmill where CAC rises while net revenue leaks out the back door.",
        },
        {
          optionId: "no",
          label: "No — hold ad expansion flat and reallocate focus to retention diagnostics",
          good: "Protects capital efficiency and fixes the root cause of churn before scaling again.",
          bad: "May temporarily moderate new-logo velocity during the repair quarter.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-23",
    role: "ceo",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "A well-funded rival just launched a free clone of your self-serve entry tier and is running aggressive comparison ads targeting your smallest accounts.",
    prompt:
      "In 2-4 sentences, outline how you would respond strategically without getting dragged into a destructive race to zero.",
    feedback: {
      recommended:
        "Do not knee-jerk match zero pricing on undifferentiated features. Audit which segments genuinely value your reliability, integrations, security, and workflow depth; double down on moving upmarket or deepening switching costs around data and team collaboration, while making sure onboarding friction doesn't gift away easy wins.",
      good:
        "Defends margin by competing on durable value, ecosystem lock-in, and segment strength rather than panicking over a free clone.",
      bad:
        "Cutting prices across the board destroys unit economics without necessarily hurting a competitor willing to subsidize losses.",
    },
  },
  {
    id: "ceo-p1-24",
    role: "ceo",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A dominant cloud marketplace proposes making your product a featured listing that could double enterprise reach in 12 months. In return, they want a 20% gross revenue share, direct customer billing ownership, and restricted access to end-user usage telemetry.",
    prompt:
      "Assess the strategic risks of accepting this channel arrangement and explain the structural protections you would insist on before signing.",
    feedback: {
      recommended:
        "Weigh the lower customer acquisition cost against losing direct billing relationships, shrinking gross margins by 20 points, and flying blind on product usage and renewal risk. Insist on contractual customer contact rights, shared usage telemetry for onboarding/support, non-exclusive distribution, and a margin cap or tiered rev-share that scales down as renewals convert.",
      good:
        "Recognizes that distribution leverage is worthless if it blinds your product loop and commoditizes you into an invisible supplier.",
      bad:
        "Surrendering both billing and customer insight turns your company into a low-margin feature vendor vulnerable to delisting or private-label copying.",
    },
  },
  {
    id: "ceo-p1-25",
    role: "ceo",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Three weeks after closing a $25M Series B, your co-founder and COO decides to step down immediately for urgent personal reasons. Rumors have not started internally or externally yet.",
    prompt: "How do you manage the departure communication and transition?",
    options: [
      {
        id: "a",
        label:
          "Wait two months before announcing so employees stay focused on the Series B momentum.",
      },
      {
        id: "b",
        label:
          "Align with the co-founder and board first, name an interim owner for every operational area, then inform employees, key customers, and investors transparently on the same day.",
      },
      {
        id: "c",
        label:
          "Issue an upbeat press release claiming the departure was a long-planned strategic move while quietly reassigning their reports over email.",
      },
    ],
    feedback: {
      recommended:
        "Option B: rapid, coordinated transparency protects morale and investor trust. Naming clear operational owners prevents a leadership vacuum before rumors fill the gap.",
      good:
        "Combines respect for the departing co-founder's privacy with decisive continuity for employees, customers, and the board.",
      bad:
        "Hiding an immediate departure erodes credibility once people notice empty calendars, while spinny PR makes staff distrust future leadership updates.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Delay the announcement for two months",
          good: "Buys brief surface calm before the news breaks.",
          bad: "Virtually guaranteed to leak inside weeks, causing far greater rumor-driven panic.",
        },
        {
          optionId: "b",
          label: "Coordinate board/interim ownership and communicate openly the same day",
          good: "Shows calm command, respects privacy, and gives teams immediate clarity on who owns what.",
          bad: "Triggers hard questions right after a raise, which honest context quickly resolves.",
        },
        {
          optionId: "c",
          label: "Publish spin-heavy PR and reassign reports quietly",
          good: "Attempts to polish external optics.",
          bad: "Feels dishonest to insiders and newly minted Series B investors alike.",
        },
      ],
    },
  },
  {
    id: "ceo-p1-26",
    role: "ceo",
    theme: "leadership",
    format: "yes_no",
    context:
      "Two senior executives urge you to mandate four days per week in the HQ office to 'restore startup velocity.' However, 40% of your engineering team was hired remotely outside the HQ metro under written remote agreements.",
    prompt: "Would you announce a sudden company-wide four-day in-office mandate without exceptions or transition plans?",
    feedback: {
      recommended:
        "No. Retroactively reversing written remote agreements forces out high-performing engineers, fractures trust, and mistakes physical presence for operational velocity.",
      good:
        "Addressing real collaboration or speed bottlenecks directly—through clearer rituals, intentional offsites, or role-specific expectations—solves velocity without triggering avoidable attrition.",
      bad:
        "Using a blanket mandate to paper over unclear goals or slow decision-making turns a management issue into a retention crisis.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — mandate four days in office immediately",
          good: "Increases ad-hoc face time for HQ-based staff.",
          bad: "Breaks commitments to 40% of engineering and drives costly regretted attrition.",
        },
        {
          optionId: "no",
          label: "No — diagnose actual velocity blockers and honor existing remote agreements",
          good: "Preserves trust and senior engineering retention while fixing real workflow drag.",
          bad: "Requires leaders to invest deliberate effort into high-trust hybrid/remote execution habits.",
        },
      ],
    },
  },
];
