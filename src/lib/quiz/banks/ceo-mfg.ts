import type { QuizQuestion } from "@/types/quiz";

export const CEO_MFG: QuizQuestion[] = [
  {
    id: "ceo-mfg-01",
    role: "ceo",
    theme: "situational",
    format: "single_choice",
    context:
      "At 6:30 a.m., your VP of Quality reports that destructive testing on a returned lot of industrial hydraulic actuators found a micro-crack in a pressure-retaining weld. About 4,200 units from that heat lot have shipped to three Tier-1 OEM customers over the past five weeks, and two OEMs have assembly lines scheduled to install them today.",
    prompt: "What is your immediate response as CEO?",
    options: [
      {
        id: "a",
        label:
          "Wait 48 hours for the metallurgy lab's final root-cause report before notifying customers so you can share a single definitive answer.",
      },
      {
        id: "b",
        label:
          "Issue an immediate containment stop-use notice to all three OEMs with lot numbers, quarantine remaining inventory, and convene a joint recall/engineering war room today.",
      },
      {
        id: "c",
        label:
          "Quietly offer to swap the actuators during the OEMs' next scheduled maintenance window to avoid triggering a formal recall filing.",
      },
    ],
    feedback: {
      recommended:
        "Option B: safety-critical defects escalate exponentially with every unit installed. Early, transparent containment protects end users, limits downstream line-stoppage liability, and preserves OEM trust during an eventual recovery.",
      good:
        "Decisive containment paired with exact lot traceability shows executive ownership and minimizes both safety exposure and reputational fallout.",
      bad:
        "Delaying notification or avoiding a formal containment notice puts field personnel at risk and converts a solvable quality crisis into regulatory and legal liability.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Wait 48 hours for the full metallurgy report",
          good: "Aiming for complete technical certainty before speaking externally is normally sensible.",
          bad: "Two customers are installing suspect pressure-retaining parts today; waiting multiplies exposure and removal cost.",
        },
        {
          optionId: "b",
          label: "Issue an immediate stop-use notice and quarantine war room",
          good: "Prevents further installation immediately, demonstrates integrity, and establishes factual control of the incident.",
          bad: "Creates acute short-term disruption and emergency replacement cost, which is far lower than a field failure.",
        },
        {
          optionId: "c",
          label: "Quietly swap parts at the next maintenance window",
          good: "Attempts to avoid headline noise with customers.",
          bad: "Leaves defective pressure hardware operating in the field and destroys credibility once OEM quality teams discover the weld flaw.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-02",
    role: "ceo",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Commercial demand is projected to exceed current shipments by 24% over the next 18 months. Your COO is requesting $42M in CapEx to break ground on a greenfield plant annex, while your three existing plants average 56% Overall Equipment Effectiveness (OEE) due to long changeovers and unplanned downtime.",
    prompt:
      "Would you approve breaking ground on the greenfield plant annex this quarter?",
    feedback: {
      recommended:
        "No. Raising existing OEE from 56% to even 70% unlocks 25% more effective capacity from assets you already own—without greenfield permitting, ramp delays, or $42M of fixed overhead.",
      good:
        "Exhausting hidden capacity in current lines before funding greenfield concrete protects ROIC and exposes whether the real constraint is equipment reliability rather than floor space.",
      bad:
        "Building new capacity on top of 56% OEE locks in permanent fixed cost and replicates operational waste at a larger scale.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — start the $42M annex now to get ahead of demand",
          good: "Secures long-term physical footprint early if customer growth continues beyond the 24% surge.",
          bad: "Commits heavy CapEx and debt service before capturing far cheaper throughput sitting inside existing plants.",
        },
        {
          optionId: "no",
          label: "No — gate expansion on raising existing OEE and solving bottlenecks",
          good: "Releases rapid, capital-light capacity via changeover reduction and maintenance discipline while preserving optionality for modular expansion.",
          bad: "Carries a risk of tight lead times in peak quarters if OEE improvement stalls or demand surges past forecast.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-03",
    role: "ceo",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your flagship medical-grade pump uses a precision CNC aluminum housing currently produced by an external contract manufacturer. Margins have compressed by 290 bps after two vendor price hikes, and your VP of Operations proposes spending $9.5M to vertically integrate machining in-house.",
    prompt:
      "In 2-4 sentences, explain the core strategic factors you would weigh before deciding to vertically integrate versus staying with contract manufacturing.",
    feedback: {
      recommended:
        "Evaluate whether machining precision is a true competitive differentiator or a commodity process, and compare total landed cost (including scrap, maintenance, skilled machinists, and utilization risk during downturns) against multi-sourcing or renegotiating with a second contract partner. Only integrate if IP protection, supply resilience, or sustained volume clearly justifies locking capital into specialized assets.",
      good:
        "Distinguishes strategic capability from short-term margin recapture, accounts for fixed-cost cyclicality, and tests lower-CapEx alternatives like dual-sourcing first.",
      bad:
        "Treating vertical integration purely as a payback on the vendor's current markup ignores utilization downturns, learning-curve scrap, and management bandwidth.",
    },
  },
  {
    id: "ceo-mfg-04",
    role: "ceo",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Seventy-two percent of the rare-earth magnet assemblies used across your industrial motor division come from a single Tier-1 supplier located in a region facing rising export-control threats and port congestion. Reshoring production to a domestic supplier would raise unit component cost by 14% and take 16 months to qualify.",
    prompt:
      "Outline how you would quantify this supplier concentration risk, structure a pragmatic reshoring or dual-sourcing roadmap, and manage near-term margin and customer commitments during the transition.",
    feedback: {
      recommended:
        "Model EBITDA and revenue-at-risk under a 30-, 90-, and 180-day supply halt—comparing that expected loss directly against the 14% unit cost premium. Adopt a staged China-plus-one or domestic dual-sourcing plan (e.g., 70/30 shifting to 50/50) rather than an abrupt cutover, fund strategic safety stock for the qualification window, lock long-term feedstock agreements where possible, and align customer pricing clauses to share geopolitical or tariff volatility transparently.",
      good:
        "Translates geopolitical exposure into concrete cash and downtime math, sequences qualification without starving current lines, and pairs technical dual-sourcing with commercial contract protection.",
      bad:
        "Either ignoring concentration risk to protect short-term gross margin or attempting an unfunded overnight switch to an unqualified domestic source.",
    },
  },
  {
    id: "ceo-mfg-05",
    role: "ceo",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your Midwest packaging line runs three shifts with 44 operators performing repetitive end-of-line palletizing. Turnover is 48% annually and ergonomics claims are rising. An integrator proposes a $6.8M robotic palletizing cell with a 2.8-year payback that would reduce required staffing on that task by 26 roles.",
    prompt: "Which decision best balances economics, execution risk, and workforce stewardship?",
    options: [
      {
        id: "a",
        label:
          "Reject automation entirely to protect headcount and try to curb turnover with a 12% across-the-board wage increase.",
      },
      {
        id: "b",
        label:
          "Approve the full automation rollout now, announce layoffs immediately upon contract signing, and backfill attrition with temporary labor during installation.",
      },
      {
        id: "c",
        label:
          "Approve a phased automation rollout starting with the highest-injury shift, commit to zero forced layoffs by redeploying affected operators via natural attrition and paid upskilling into maintenance/QA roles, and tie phase two to verified uptime.",
      },
    ],
    feedback: {
      recommended:
        "Option C: combining automation with redeployment and natural attrition captures ergonomic and throughput gains without triggering a plant-floor morale collapse or knowledge drain during commissioning.",
      good:
        "Ties capital deployment to proven uptime while honoring existing employees, directly solving both the retention crisis and the injury exposure.",
      bad:
        "Sweeping layoffs poison commissioning execution and erode community trust, while throwing wages at repetitive physical injury leaves the root cause intact.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Reject automation and raise wages 12%",
          good: "Preserves current staffing levels and signals short-term wage support.",
          bad: "Permanently raises unit labor cost without fixing ergonomic injury rates or long-term turnover.",
        },
        {
          optionId: "b",
          label: "Automate everything and announce immediate layoffs",
          good: "Targets the fastest theoretical labor-cost reduction on paper.",
          bad: "Triggers high attrition of your best operators before commissioning finishes, risking severe downtime and safety incidents.",
        },
        {
          optionId: "c",
          label: "Phase automation with attrition-based redeployment and upskilling",
          good: "De-risks the ramp, reduces injuries first, builds internal technical talent, and earns workforce buy-in.",
          bad: "Takes slightly longer to realize full headcount savings than an abrupt workforce reduction.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-06",
    role: "ceo",
    theme: "leadership",
    format: "yes_no",
    context:
      "During the final 48 hours of Q4, a plant manager halted your highest-margin assembly line for six hours after an operator reported an intermittent light-curtain interlock failure on a hydraulic press. The shutdown caused a $340k shipment to slip into January and irritated a vocal sales VP demanding disciplinary action.",
    prompt: "Do you publicly back the plant manager's decision to stop the line?",
    feedback: {
      recommended:
        "Yes. Stop-work authority is only real when executives defend it on the most financially inconvenient day of the quarter. Reprimanding the manager would teach every supervisor on the floor that targets outrank human safety.",
      good:
        "Publicly reinforcing stop-work authority cements a genuine safety-first culture, cuts long-term catastrophic risk, and earns lasting credibility with frontline workers.",
      bad:
        "Undercutting a safety halt to protect a single quarterly shipment destroys trust across every plant and invites a life-altering injury.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — publicly endorse the stop-work call and fix the interlock",
          good: "Validates that safety is non-negotiable under pressure and encourages early reporting of near misses.",
          bad: "Requires explaining a $340k timing variance in the Q4 close, which is easily framed as disciplined operational governance.",
        },
        {
          optionId: "no",
          label: "No — penalize the manager for missing the Q4 shipment cutoff",
          good: "Signals intense pressure for hitting quarterly revenue dates.",
          bad: "Teaches supervisors to bypass safety interlocks when targets are tight, exponentially raising fatality, OSHA, and shutdown risk.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-07",
    role: "ceo",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "You operate four factories acquired over eight years. Plant A already has clean PLC/SCADA telemetry; Plant D still tracks downtime on paper clipboards. Your CIO wants to allocate this year's $12M digital transformation budget equally ($3M per site) to keep the four plant directors happy.",
    prompt:
      "In 2-4 sentences, explain how you would reallocate that $12M across the four sites instead of dividing it evenly.",
    feedback: {
      recommended:
        "Reject equal-slice politics and fund by readiness and marginal return: invest heavily in standardized data foundations and basic sensors at lagging sites (like Plant D) only after clearing core maintenance discipline, while proving scalable smart-factory use cases at the most ready site (Plant A) as a blueprint. Establish shared KPIs and a sequenced wave plan so every plant sees its turn without wasting capital on premature software.",
      good:
        "Aligns capital with OT maturity, uses one flagship plant to de-risk standards before replicating, and eliminates fair-share peanut-buttering.",
      bad:
        "Splitting digital CapEx evenly guarantees Plant A stalls short of scale while Plant D burns budget on analytics tools it lacks clean data to feed.",
    },
  },
  {
    id: "ceo-mfg-08",
    role: "ceo",
    theme: "prioritization",
    format: "long_text",
    context:
      "Your engineering and IT leaders submitted four competing smart-factory proposals for next year, totaling $22M, but the board approved an $8.5M envelope: (1) predictive maintenance sensors on three bottleneck forging presses ($3.2M), (2) automated optical inspection on the final assembly line ($4.8M), (3) a full-plant 3D digital twin ($7.5M), and (4) an ERP modernization upgrade ($6.5M).",
    prompt:
      "Detail how you would prioritize and sequence these investments within the $8.5M budget, what criteria drive your ranking, and which proposals you would defer or stage.",
    feedback: {
      recommended:
        "Fund the highest-leverage bottleneck and quality-containment wins first: predictive maintenance on the three bottleneck presses ($3.2M) and targeted automated optical inspection ($4.8M), leaving $0.5M for integration/contingency—directly reducing unplanned downtime and defect escapes with measurable 12–18 month payback. Defer the $7.5M digital twin until clean sensor data exists across lines, and break the $6.5M ERP upgrade into a scoped phase-zero data-hygiene audit rather than a big-bang rewrite.",
      good:
        "Ranks projects strictly by constraint theory, measurable EBITDA payback, and operational readiness rather than vendor hype.",
      bad:
        "Spending nearly the whole budget on a flashy digital twin or an over-scoped ERP swap leaves bottleneck presses failing and defects escaping.",
    },
  },
  {
    id: "ceo-mfg-09",
    role: "ceo",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Electricity and natural gas now represent 11% of conversion cost across your aluminum extrusion plant and jumped 28% year-over-year. Meanwhile, two major European OEM customers have added Scope 2 emissions disclosures to their 2027 RFQ scoring.",
    prompt: "Which energy strategy offers the best balance of cost control, resilience, and commercial competitiveness?",
    options: [
      {
        id: "a",
        label:
          "Stay fully exposed to spot utility rates to avoid long-term contract commitments and absorb price swings inside product margins.",
      },
      {
        id: "b",
        label:
          "Execute an immediate $19M debt-funded rooftop solar and battery microgrid covering 85% of plant peak demand before completing energy-efficiency audits.",
      },
      {
        id: "c",
        label:
          "Fund low-CapEx furnace heat-recovery and peak-shaving retrofits first, lock a 5-year blended renewable PPA for ~60% of baseload, and preserve flexibility for phased on-site generation.",
      },
    ],
    feedback: {
      recommended:
        "Option C: eliminating wasted joules first shrinks the load you have to buy or generate, while a partial renewable PPA caps price volatility and satisfies OEM Scope 2 requirements without straining the balance sheet.",
      good:
        "Sequences efficiency before generation, hedges majority baseload cost, and turns sustainability compliance into an RFQ advantage.",
      bad:
        "Spot exposure leaves margins hostage to energy spikes, while oversizing debt-funded on-site generation wastes capital powering avoidable furnace inefficiency.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Stay on spot utility rates",
          good: "Preserves total contract flexibility and requires zero upfront CapEx.",
          bad: "Leaves 11% of conversion cost unhedged and risks losing points on European OEM sustainability RFQs.",
        },
        {
          optionId: "b",
          label: "Build a $19M debt-funded solar/battery microgrid immediately",
          good: "Aggressively lowers grid dependence and creates strong marketing visibility.",
          bad: "Over-capitalizes the balance sheet before removing avoidable thermal losses and compresses cash flow if rates ease.",
        },
        {
          optionId: "c",
          label: "Efficiency retrofits plus a 60% renewable PPA and phased options",
          good: "Delivers fast ROI on waste reduction, stabilizes energy cost, and meets customer ESG thresholds prudently.",
          bad: "Leaves ~40% of peak load partially exposed to market pricing, requiring active monitoring.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-10",
    role: "ceo",
    theme: "evaluation",
    format: "yes_no",
    context:
      "An industrial AI vendor completed a 10-week pilot on your cleanest, newest CNC line and reports a 22% cycle-time improvement. However, during the pilot two vendor engineers stayed on site full-time manually retuning parameters daily, and the baseline comparison omitted the worst changeover week from the prior month.",
    prompt:
      "Would you sign a three-year, $4.4M enterprise rollout contract covering all 14 production lines based on those pilot results?",
    feedback: {
      recommended:
        "No. The pilot suffered from both Hawthorne/concierge tuning and a skewed baseline. Demand an unassisted, multi-line validation on a representative legacy line against a clean baseline before locking in a multi-year enterprise commitment.",
      good:
        "Separating genuine software capability from hero-engineering support and cherry-picked baselines protects millions in CapEx and IT credibility.",
      bad:
        "Scaling a vendor-babysat pilot across older machines with dirty data is the primary reason industrial AI rollouts stall with negative ROI.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — lock in the enterprise deal to capture momentum",
          good: "Could secure a volume discount if the vendor's model genuinely generalizes without manual tuning.",
          bad: "Commits $4.4M on contaminated evidence; once vendor engineers leave, gains routinely collapse on older equipment.",
        },
        {
          optionId: "no",
          label: "No — require an unassisted validation on a representative legacy line",
          good: "Verifies true autonomous ROI, integration effort, and operator adoption before committing multi-year spend.",
          bad: "Delays full-fleet deployment by one quarter, a small price compared to stranded software spend.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-11",
    role: "ceo",
    theme: "situational",
    format: "short_text",
    context:
      "A surprise 20% import tariff on cold-rolled specialty steel takes effect in 30 days, threatening to erase 380 bps of gross margin across fixed-price annual contracts with your top six industrial equipment customers.",
    prompt:
      "In 2-4 sentences, describe how you would brief the board and approach customer pricing conversations over the next two weeks.",
    feedback: {
      recommended:
        "Quantify exact net exposure per product family and contract clause before speaking to the board, pairing the hit with concrete mitigation levers (domestic mill allocation, inventory pull-forward within cash limits, and engineering substitution). Approach key customers proactively with open-book steel index documentation to negotiate phased surcharges or shared pass-through mechanisms rather than waiting until margins bleed out.",
      good:
        "Moves fast with transparent unit-economics math, protects commercial relationships with open-book facts, and activates both supply and pricing levers together.",
      bad:
        "Either absorbing an unbudgeted 380 bps margin shock silently or firing off unilateral surcharge letters without checking contract language and customer alternatives.",
    },
  },
  {
    id: "ceo-mfg-12",
    role: "ceo",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Field warranty returns on your outdoor telecom enclosures spiked from 0.6% to 3.1% over the past four months due to gasket delamination in humid climates. Investigation reveals procurement approved a lower-cost adhesive supplier nine months ago under a cost-down initiative, bypassing the 1,000-hour thermal-humidity aging test.",
    prompt:
      "Lay out your full response covering field containment, root-cause accountability, manufacturing/procurement governance reform, and customer recovery.",
    feedback: {
      recommended:
        "Immediately restore the previously qualified adhesive on active production lines, isolate affected serial ranges using batch traceability, and launch proactive field inspections/kit replacements for highest-risk coastal deployments. Hold an objective post-mortem examining why cost-down incentives bypassed engineering change control (ECN), install mandatory cross-functional sign-off gates (Quality, Reliability, Operations, Procurement) for any material substitution, and assign executive sponsors to rebuild trust with affected telecom carriers through transparent SLA credits and updated test reports.",
      good:
        "Stops bleeding immediately, fixes the broken incentive and ECN gate instead of blaming one buyer, and manages field customer recovery proactively.",
      bad:
        "Treating this purely as a purchasing mistake to punish ignores the governance gap that let a material change skip reliability testing.",
    },
  },
  {
    id: "ceo-mfg-13",
    role: "ceo",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "You serve North American and European industrial buyers from a single mega-plant in Southeast Asia. Freight volatility, lead times exceeding 11 weeks, and rising customer localization clauses are eroding win rates on new bids.",
    prompt: "Which manufacturing footprint strategy best positions the company over the next five years?",
    options: [
      {
        id: "a",
        label:
          "Double down on the single Southeast Asian mega-plant to maximize economies of scale and compete strictly on lowest unit price.",
      },
      {
        id: "b",
        label:
          "Close the Asian facility completely and consolidate all global production into one high-cost U.S. plant to eliminate ocean freight.",
      },
      {
        id: "c",
        label:
          "Maintain the Asian hub for core standardized sub-assemblies while establishing regional final-assembly/customization cells closer to North American and European customers.",
      },
    ],
    feedback: {
      recommended:
        "Option C: a hub-and-spoke footprint retains scale advantages on standardized components while shrinking customer lead times, enabling localization compliance, and reducing finished-goods freight risk.",
      good:
        "Balances unit-cost competitiveness with regional responsiveness and insulates both continents from single-corridor disruption.",
      bad:
        "Extreme concentration leaves win rates exposed to freight and geopolitical shocks, while abandoning Asian scale overnight destroys margin on price-sensitive SKUs.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Double down on the single Asian mega-plant",
          good: "Maximizes short-term labor and tooling amortization.",
          bad: "Leaves 11-week lead times, freight spikes, and localization disqualifications unresolved.",
        },
        {
          optionId: "b",
          label: "Close Asia and consolidate into one U.S. plant",
          good: "Simplifies logistics into North America and eliminates trans-Pacific lead times.",
          bad: "Triggers massive exit/CapEx costs, raises unit cost on global SKUs, and still leaves European buyers crossing an ocean.",
        },
        {
          optionId: "c",
          label: "Core hub plus regional final-assembly cells",
          good: "Protects component scale while delivering rapid regional customization, resilience, and better win rates.",
          bad: "Adds inventory-planning and multi-site quality coordination complexity that requires disciplined ERP/S&OP execution.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-14",
    role: "ceo",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A major automotive customer offers a $7.2M rush contract at a 34% gross margin—well above your 21% average. Meeting their delivery date requires substituting an aerospace-grade alloy that has passed basic tensile testing from a secondary mill, though full corrosion and fatigue qualification won't finish for six more weeks.",
    prompt:
      "Would you approve starting production with the substitute alloy before full qualification completes?",
    feedback: {
      recommended:
        "No. Unqualified alloy deviations in automotive supply chains carry asymmetric liability—one warranty recall or line-stoppage penalty can wipe out ten times the margin of the rush order. Negotiate a documented deviation waiver or phased shipment tied to completed testing instead.",
      good:
        "Protects the balance sheet and brand reputation from catastrophic tail risk that dwarf a single high-margin quarter.",
      bad:
        "Chasing attractive headline margin by skipping metallurgical qualification bets the company's automotive certification and customer trust on an unverified assumption.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — produce now while fatigue testing runs in parallel",
          good: "Captures a rare 34%-margin rush order if the substitute passes without issue.",
          bad: "Exposes the company to full automotive recall, rework, and IATF 16949 audit penalties if corrosion or fatigue tests fail.",
        },
        {
          optionId: "no",
          label: "No — hold release until qualification finishes or obtain written OEM deviation approval",
          good: "Caps downside exposure, maintains certification integrity, and shifts decision transparency properly to the OEM engineering team.",
          bad: "Risks losing part or all of the rush order if the customer refuses to wait for full test sign-off.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-15",
    role: "ceo",
    theme: "decision_making",
    format: "yes_no",
    context:
      "A legacy mechanical valve line generates 6% of total revenue at a 4% gross margin, yet consumes 22% of total machine changeover hours and requires stocking 190 unique slow-moving spare parts. A founding customer still orders it every quarter.",
    prompt:
      "Would you initiate a structured 12-month sunset and migration plan for that legacy valve line?",
    feedback: {
      recommended:
        "Yes. Consuming 22% of changeover capacity for 6% of low-margin revenue severely drags overall plant OEE and starves higher-growth lines. A respectful 12-month end-of-life plan with last-time-buy options protects the founding customer relationship while reclaiming high-value capacity.",
      good:
        "Applies disciplined portfolio pruning to free hidden capacity and working capital without burning legacy customer bridges.",
      bad:
        "Keeping a margin-dilutive legacy line alive out of nostalgia forces every healthy product line to subsidize its changeover drag.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — run a 12-month sunset with last-time-buy and migration support",
          good: "Reclaims 22% of changeover capacity, cuts SKU clutter, and treats the founding customer fairly with long notice.",
          bad: "Requires tough executive conversations and potential short-term revenue dip if the customer doesn't convert to newer models.",
        },
        {
          optionId: "no",
          label: "No — keep producing the valve indefinitely to avoid upsetting a founding account",
          good: "Avoids a sensitive commercial conversation in the short term.",
          bad: "Locks up valuable press time, inflates working capital, and depresses total plant margin indefinitely.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-16",
    role: "ceo",
    theme: "leadership",
    format: "long_text",
    context:
      "You are launching a two-year robotic welding and MES modernization program across two unionized plants where average worker tenure is 14 years. Rumors of mass layoffs have sparked slowdowns, increased absenteeism, and resistance from veteran line leads refusing to log downtime codes in the new tablets.",
    prompt:
      "Describe the leadership, communication, and change-management plan you would execute to rebuild trust, maintain plant safety and output, and turn veteran operators into advocates for the modernization.",
    feedback: {
      recommended:
        "Show up personally on the shop floor across all shifts—do not delegate bad-news rumors to memos. Tell the plain truth about why automation is required for long-term plant competitiveness, establish clear employment guardrails (e.g., training, redeployment, and attrition commitments negotiated transparently with union leadership), and involve respected veteran welders and line leads directly in designing the MES tablet workflows so the tool actually solves their daily frustrations. Track adoption by listening to defect/downtime feedback early, celebrate small wins publicly, and reward supervisors who build capability rather than just pushing output.",
      good:
        "Combines direct visible leadership, honest job-security framing, collaborative union engagement, and frontline co-design to dissolve passive resistance.",
      bad:
        "Relying on corporate email blasts, punitive tablet-compliance mandates, or evasive talk about 'efficiency synergies' hardens distrust and stalls ROI.",
    },
  },
  {
    id: "ceo-mfg-17",
    role: "ceo",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Higher interest rates forced your board to trim next year's capital budget from $28M to $18M. You have three urgent requests: (1) $10M to replace two aging boilers rated high-risk for unplanned winter outage, (2) $11M for a high-speed stamping press to capture incremental OEM volume, and (3) $7M for an enterprise MES upgrade.",
    prompt: "How should you allocate the $18M budget?",
    options: [
      {
        id: "a",
        label:
          "Fund the $11M stamping press and $7M MES upgrade to prioritize growth, deferring boiler replacement for another year with temporary patchwork repairs.",
      },
      {
        id: "b",
        label:
          "Fund the $10M boiler replacement to eliminate catastrophic shutdown risk, allocate $8M to targeted debottlenecking and phased MES pilots on constraint lines, and gate the stamping press behind proven demand or next year's budget.",
      },
      {
        id: "c",
        label:
          "Cut every proposal proportionally by ~35% so all three teams receive partial funding and start work immediately.",
      },
    ],
    feedback: {
      recommended:
        "Option B: resilience and safety-critical infrastructure always come before discretionary expansion. Replacing the aging boilers eliminates an existential winter plant shutdown while preserving $8M for targeted, fast-payback digital and debottlenecking wins.",
      good:
        "Protects business continuity first, enforces clean capital gates for expansion, and avoids half-finished projects across the board.",
      bad:
        "Gambling a winter shutdown for a new press or slicing every budget by 35% guarantees underfunded, delayed capital projects.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Prioritize stamping press + MES, patch the boilers",
          good: "Pursues top-line revenue expansion immediately.",
          bad: "A single winter boiler failure shuts down the entire plant—including the brand-new press—and destroys customer SLAs.",
        },
        {
          optionId: "b",
          label: "Replace boilers + $8M focused debottlenecking/MES pilot",
          good: "Eliminates single-point-of-failure utility risk while advancing measurable productivity gains inside the budget.",
          bad: "Delays capturing incremental stamping volume unless bridged temporarily with subcontracting.",
        },
        {
          optionId: "c",
          label: "Cut all three proposals by 35%",
          good: "Feels politically fair during a tense budgeting cycle.",
          bad: "Leaves the boilers unreplaced, the press unbought, and the MES too stripped down to deliver reliable data.",
        },
      ],
    },
  },
  {
    id: "ceo-mfg-18",
    role: "ceo",
    theme: "prioritization",
    format: "short_text",
    context:
      "You just closed the acquisition of a regional precision-plastics plant operating at 51% OEE, a 4.2% scrap rate, and an OSHA recordable rate twice your corporate average. Customer on-time delivery sits at 79%.",
    prompt:
      "In 2-4 sentences, outline your top three priorities for the first 90 days in strict sequence.",
    feedback: {
      recommended:
        "Days 1–30: stabilize safety immediately (hazard audits, lockout/tagout enforcement, daily shift huddles) and protect key customers with honest delivery recovery plans. Days 31–60: stop obvious scrap bleeding through basic statistical process control, preventive maintenance fundamentals, and clear line accountability. Days 61–90: stabilize on-time delivery above 90% and establish clean baseline OEE metrics before launching any ERP integration or automation CapEx.",
      good:
        "Correctly sequences safety and customer containment before scrap reduction, process stability, and longer-term digital integration.",
      bad:
        "Rushing straight into ERP consolidation, headcount cuts, or automation investments while safety risks and 4.2% scrap are out of control.",
    },
  },
  {
    id: "ceo-mfg-19",
    role: "ceo",
    theme: "trade_off",
    format: "short_text",
    context:
      "Your largest OEM customer wants you to ship 800 pre-production units for their high-visibility trade-show launch three weeks before your final thermal-cycling durability test completes. Refusing risks straining the relationship during an upcoming $30M multi-year contract renewal.",
    prompt:
      "In 2-4 sentences, describe the trade-off boundary you would set to support the customer without exposing your company to unacceptable quality or legal risk.",
    feedback: {
      recommended:
        "Offer a clearly labeled, non-commercial 'demo/show-unit only' release restricted strictly to trade-show display use—not end-customer deployment—backed by a written engineering deviation waiver stating durability testing is still in progress and limiting warranty/liability until final PPAP sign-off. Pair the shipment with accelerated test updates so the customer sees proactive partnership rather than a rigid refusal.",
      good:
        "Protects the strategic relationship with creative problem-solving while drawing an unbreakable legal and quality boundary between display hardware and production approval.",
      bad:
        "Either flatly saying 'no' without alternatives or shipping unlabeled units that could silently end up installed with end customers before validation finishes.",
    },
  },
  {
    id: "ceo-mfg-20",
    role: "ceo",
    theme: "evaluation",
    format: "long_text",
    context:
      "Twelve months after commissioning an $11M smart-factory automation line, actual throughput is 35% below the original business case, changeover times doubled compared to the legacy manual line, and maintenance overtime spiked because only two technicians understand the custom PLC logic.",
    prompt:
      "Outline the diagnostic evaluation you would lead to separate vendor failure from internal execution gaps, decide whether to remediate or re-scope the line, and reform your future CapEx approval process.",
    feedback: {
      recommended:
        "Run a blameless, evidence-based post-mortem decomposing the 35% gap into machine availability, speed losses, changeover bottlenecks, upstream material starvation, and scrap—comparing contractual vendor acceptance criteria against actual factory operating conditions (SKU mix, ambient tolerances, operator skill). Assign a cross-functional SWAT team (maintenance, controls, operator leads, vendor) with a 90-day remediation milestone before committing more cash: simplify over-engineered tooling, cross-train maintenance technicians with proper documentation, and enforce contractual remedies where specs truly fell short. Finally, upgrade CapEx governance by requiring stress-tested SKU-mix simulations, independent operational readiness reviews, maintenance maintainability gates, and staged milestone holdbacks tied to sustained 30-day steady-state runs.",
      good:
        "Diagnoses root causes systematically rather than hunting scapegoats, sets clear 90-day remediation gates, and permanently hardens CapEx approval discipline.",
      bad:
        "Sunk-cost throwing of extra cash at the vendor without isolating availability vs. changeover losses, or burying the miss without reforming future business-case standards.",
    },
  },
];
