import type { QuizQuestion } from "@/types/quiz";

export const TESTER_ENGINEER_PART1: QuizQuestion[] = [
  {
    id: "qa-p1-01",
    role: "tester_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "Your weekly release train is scheduled to deploy in 90 minutes. An end-to-end Playwright checkout test has failed on 2 of the last 3 CI runs with a timeout waiting for the confirmation modal, while unit tests, API integration tests, and manual smoke checks on staging all pass.",
    prompt: "How do you handle the failing checkout test right now?",
    options: [
      {
        id: "a",
        label:
          "Re-run the CI job until it passes green and log a low-priority cleanup ticket for next sprint.",
      },
      {
        id: "b",
        label:
          "Capture the Playwright trace and network logs, verify the modal latency root cause against staging, and release only if the failure is proven test-harness timing rather than a real race condition.",
      },
      {
        id: "c",
        label:
          "Halt the release train indefinitely until the full E2E suite runs green three consecutive times.",
      },
    ],
    feedback: {
      recommended:
        "Investigate the failure artifact first (option b). A flaky checkout test might be masking a genuine race condition or slow payment-confirmation response, so neither blind retries nor an indefinite freeze without diagnosis is sound.",
      good: "Inspecting traces, backend response timings, and retry evidence lets you make a risk-informed go/no-go decision in minutes while creating a concrete reproduction artifact for the fix.",
      bad: "Re-running until green trains the team to ignore real checkout regressions, and blocking indefinitely without inspecting traces wastes release capacity on what may be a brittle selector or wait condition.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Re-run the CI job until it passes green and log a low-priority cleanup ticket for next sprint.",
          good: "Keeps the release train moving when the team is under tight deadline pressure.",
          bad: "Normalizes retry-driven releases and risks shipping a subtle checkout race condition to customers.",
        },
        {
          optionId: "b",
          label:
            "Capture the Playwright trace and network logs, verify the modal latency root cause against staging, and release only if the failure is proven test-harness timing rather than a real race condition.",
          good: "Balances release velocity with defect prevention by replacing guesswork with trace evidence.",
          bad: "Requires focused debugging time during the release window and disciplined follow-through to fix the flake afterward.",
        },
        {
          optionId: "c",
          label:
            "Halt the release train indefinitely until the full E2E suite runs green three consecutive times.",
          good: "Strictly protects production if the failure turns out to be a genuine intermittent checkout outage.",
          bad: "Can stall unrelated, low-risk changes for hours without actually identifying why the test timed out.",
        },
      ],
    },
  },
  {
    id: "qa-p1-02",
    role: "tester_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Several developers propose moving five intermittently failing integration tests into a skipped `quarantine` suite to unblock pull requests immediately. No owner, expiration date, or tracking dashboard is attached to the proposal.",
    prompt:
      "Should you approve moving those tests into an unowned quarantine suite?",
    feedback: {
      recommended:
        "No. Quarantining flaky tests only works when paired with an assigned owner, a tracked ticket, a strict SLA or expiry date, and continued execution in a non-blocking reporting job.",
      good: "Requiring ownership, root-cause tracking, and an expiry date restores CI signal without turning quarantine into a permanent graveyard where critical regressions quietly disappear.",
      bad: "Approving an unowned quarantine quickly accumulates dead tests, erodes coverage over critical paths, and leaves the underlying flakiness permanently unresolved.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Immediately unblocks pull requests and reduces developer frustration in the short term.",
          bad: "Creates a silent coverage blind spot where real bugs can hide indefinitely because nobody is accountable for fixing or restoring the tests.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Forces explicit ownership, time-bound remediation, and visibility so test reliability actually improves.",
          bad: "May cause short-term friction with developers unless you offer a fast quarantine workflow with clear exit criteria.",
        },
      ],
    },
  },
  {
    id: "qa-p1-03",
    role: "tester_engineer",
    theme: "strategic_thinking",
    format: "long_text",
    context:
      "Your B2B SaaS product has an inverted test pyramid: 70% browser E2E tests, 20% service integration tests, and 10% unit tests. CI takes 55 minutes per pull request, and engineers frequently bypass checks or merge giant batches to avoid waiting.",
    prompt:
      "Outline your phased strategy over the next quarter to rebalance the test pyramid without sacrificing release confidence.",
    feedback: {
      recommended:
        "Shift assertions down to the lowest layer that still validates the behavior: inventory duplicated E2E cases, push business-rule permutations into fast unit and API contract tests, keep E2E strictly for critical user journeys, and track both CI runtime and escaped defect rate.",
      good: "A strong plan avoids deleting E2E coverage blindly. It sequences replacement before removal, involves developers in owning lower-level tests, parallelizes remaining browser suites, and measures success with feedback time and flake rate.",
      bad: "A weak plan treats this as a big-bang rewrite, deletes browser tests before lower-layer equivalents exist, or sets arbitrary ratio targets without linking layers to real failure modes.",
    },
  },
  {
    id: "qa-p1-04",
    role: "tester_engineer",
    theme: "risk_assessment",
    format: "single_choice",
    context:
      "During pre-release triage, two defects are logged: (1) a reproducible crash during enterprise SAML SSO login when a user's display name contains a non-ASCII apostrophe, affecting 3 of 200 enterprise accounts, and (2) a misspelling of the word 'Enterprise' on the public pricing page hero.",
    prompt: "How should you classify severity and priority for these two bugs?",
    options: [
      {
        id: "a",
        label:
          "Both are high severity because one blocks authentication and the other harms brand trust on a high-traffic page.",
      },
      {
        id: "b",
        label:
          "The SSO crash is high severity and high priority (blocks core access with no workaround); the pricing typo is low severity with medium-to-high priority depending on the marketing launch window.",
      },
      {
        id: "c",
        label:
          "The pricing typo is higher priority than the SSO crash because more visitors see the homepage than use non-ASCII SSO names.",
      },
    ],
    feedback: {
      recommended:
        "Separate technical impact (severity) from business urgency (priority), as in option b. An authentication crash is a severe defect even when triggered by a small subset of accounts, while a typo is low severity that may still be fixed quickly because it is trivial and visible.",
      good: "Clear severity/priority separation prevents conflating blast radius with user-visible frequency and lets engineering fix the trivial typo alongside addressing the high-severity SSO root cause.",
      bad: "Treating cosmetic issues as high severity dilutes incident language, while deprioritizing authentication crashes leaves enterprise customers locked out and exposed to churn.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Both are high severity because one blocks authentication and the other harms brand trust on a high-traffic page.",
          good: "Acknowledges that customer perception on the pricing page carries real business value.",
          bad: "Blurs severity definitions so teams can no longer distinguish functional outages from copy edits.",
        },
        {
          optionId: "b",
          label:
            "The SSO crash is high severity and high priority (blocks core access with no workaround); the pricing typo is low severity with medium-to-high priority depending on the marketing launch window.",
          good: "Accurately separates system impact from scheduling urgency and reflects realistic enterprise risk.",
          bad: "Requires clear communication with marketing stakeholders who may instinctively ask for a Sev-1 label on the typo.",
        },
        {
          optionId: "c",
          label:
            "The pricing typo is higher priority than the SSO crash because more visitors see the homepage than use non-ASCII SSO names.",
          good: "Considers raw impression count when ranking visibility.",
          bad: "Undervalues hard blockers for paying enterprise customers and invites internationalized-input regressions.",
        },
      ],
    },
  },
  {
    id: "qa-p1-05",
    role: "tester_engineer",
    theme: "decision_making",
    format: "yes_no",
    context:
      "Hours before a planned feature launch, QA discovers a P2 visual overlap on viewports narrower than 340px where the 'Apply Coupon' button slightly touches the order total text. The button remains clickable, checkout completes normally, and analytics show fewer than 0.2% of sessions occur below 340px.",
    prompt:
      "Should you recommend proceeding with the launch and scheduling the CSS fix as a fast-follow patch?",
    feedback: {
      recommended:
        "Yes, provided the product owner formally accepts the documented known issue and a follow-up ticket is queued for the next patch. Core functionality, accessibility focus order, and revenue flow remain intact.",
      good: "Using analytics, functional impact, and explicit stakeholder sign-off demonstrates pragmatic release judgment rather than blocking a launch over a minor, low-frequency layout defect.",
      bad: "Reflexively blocking every P2 visual defect delays customer value unnecessarily; conversely, shipping silently without documenting the known issue breaks trust with support and stakeholders.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Protects launch timing when the defect is non-blocking, measurable, and affects a very small viewport segment.",
          bad: "Ships a known polish flaw that could affect narrow-screen or zoomed-in accessibility users until the patch lands.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Prevents any visual defect from reaching production and protects strict quality optics on launch day.",
          bad: "Risk-averse overreaction for a low-frequency, non-blocking layout issue that could delay higher-value fixes and features.",
        },
      ],
    },
  },
  {
    id: "qa-p1-06",
    role: "tester_engineer",
    theme: "leadership",
    format: "short_text",
    context:
      "Developers on your squad routinely hand over completed pull requests on the last day of the sprint, leaving QA with rushed testing and frequent scope misunderstandings. You want to introduce shift-left practices without making the team feel policed.",
    prompt:
      "What two concrete rituals or artifacts would you introduce during refinement or sprint kickoff to shift testing left?",
    feedback: {
      recommended:
        "Example-mapping or 'Three Amigos' sessions (dev, QA, product) before coding begins to clarify acceptance criteria and edge cases, paired with a brief testability/risk checklist embedded in the ticket definition of ready.",
      good: "Collaborative discovery before implementation catches ambiguous requirements cheaply, creates shared ownership of test cases, and reduces late-sprint rework.",
      bad: "Adding mandatory QA approval gates after coding finishes or writing long standalone test plans nobody reads keeps testing strictly shift-right.",
    },
  },
  {
    id: "qa-p1-07",
    role: "tester_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Your team is launching a consumer mobile app. Budget allows maintaining 6 physical test devices and a modest cloud device farm allocation. Product asks to cover 'every popular phone from the last five years.'",
    prompt: "How do you allocate your mobile device matrix?",
    options: [
      {
        id: "a",
        label:
          "Pick the 6 newest flagship iOS and Android devices so you test on the fastest hardware with the latest OS versions.",
      },
      {
        id: "b",
        label:
          "Combine traffic/OS analytics with hardware diversity: cover top OS versions, one small-screen and one large-screen layout, a low-RAM Android device on physical hardware, and use the cloud farm for long-tail OEM skins.",
      },
      {
        id: "c",
        label:
          "Run automated tests exclusively on emulators and simulators and skip physical device testing entirely to save budget.",
      },
    ],
    feedback: {
      recommended:
        "Option b maximizes defect discovery per dollar by matching real user distribution and intentionally stressing screen sizes, memory pressure, and manufacturer-specific Android behaviors.",
      good: "A risk-weighted matrix catches OOM crashes, keyboard overlaps, and vendor WebView quirks that never appear on flagship hardware or emulators alone.",
      bad: "Testing only flagships misses performance and layout bugs on budget devices, while emulator-only testing misses real touch, camera, battery, and OS-skin defects.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Pick the 6 newest flagship iOS and Android devices so you test on the fastest hardware with the latest OS versions.",
          good: "Ensures a polished experience for early adopters on current flagship releases.",
          bad: "Creates a severe blind spot for older OS versions, smaller viewports, and memory-constrained Android devices.",
        },
        {
          optionId: "b",
          label:
            "Combine traffic/OS analytics with hardware diversity: cover top OS versions, one small-screen and one large-screen layout, a low-RAM Android device on physical hardware, and use the cloud farm for long-tail OEM skins.",
          good: "Balances real-world coverage, hardware constraints, and cost efficiency across physical and cloud environments.",
          bad: "Requires periodic matrix reviews every quarter as OS share and analytics shift.",
        },
        {
          optionId: "c",
          label:
            "Run automated tests exclusively on emulators and simulators and skip physical device testing entirely to save budget.",
          good: "Delivers fast, cheap, parallelizable feedback in CI for functional logic.",
          bad: "Misses real-device issues like thermal throttling, permission dialogs, biometric prompts, and OEM browser quirks.",
        },
      ],
    },
  },
  {
    id: "qa-p1-08",
    role: "tester_engineer",
    theme: "prioritization",
    format: "short_text",
    context:
      "An urgent hotfix changes how discount codes calculate tax on subscription renewals. The full regression suite takes two days, but leadership expects the hotfix verified and deployed within four hours.",
    prompt:
      "Explain how you scope your 4-hour regression window and what you explicitly leave out.",
    feedback: {
      recommended:
        "Use change-impact analysis to test the modified billing/tax calculation paths, renewal webhooks, rounding/currency boundaries, and core checkout/invoice smoke tests. Explicitly defer unrelated areas (profile settings, reporting exports, marketing pages) and note that residual risk in the release note.",
      good: "Risk-based scoping targets the blast radius and critical revenue paths while transparently communicating what was not exercised inside the 4-hour window.",
      bad: "Running the first 20% of the full suite in alphabetical order or claiming 'full regression passed' under a compressed window gives false confidence.",
    },
  },
  {
    id: "qa-p1-09",
    role: "tester_engineer",
    theme: "trade_off",
    format: "single_choice",
    context:
      "Your backend service processes Stripe-style payment webhooks for invoice settlement. Local mocks make CI tests fast and deterministic, but last quarter a real webhook payload added a nullable nested field that broke production parsing.",
    prompt: "Which testing approach gives you the best balance of speed and fidelity?",
    options: [
      {
        id: "a",
        label:
          "Use mocked webhook payloads generated from versioned provider schemas in CI for every PR, plus a scheduled nightly smoke test against the real payment sandbox.",
      },
      {
        id: "b",
        label:
          "Replace all mocks with live calls to the third-party sandbox on every single pull request.",
      },
      {
        id: "c",
        label:
          "Keep hand-written static mocks only and rely on production monitoring to catch future payload changes.",
      },
    ],
    feedback: {
      recommended:
        "Option a combines fast, deterministic PR checks using schema-validated mocks with periodic real-sandbox verification to catch undocumented drift before it hits production.",
      good: "Separating fast feedback from high-fidelity integration prevents third-party rate limits and downtime from blocking merges while still validating real wire compatibility.",
      bad: "Running live sandbox calls on every PR makes CI slow and flaky, while hand-written static mocks drift silently away from what the vendor actually sends.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Use mocked webhook payloads generated from versioned provider schemas in CI for every PR, plus a scheduled nightly smoke test against the real payment sandbox.",
          good: "Delivers fast PR feedback while catching schema evolution and authentication issues on a predictable cadence.",
          bad: "Adds slight maintenance overhead to keep recorded fixtures and sandbox credentials current.",
        },
        {
          optionId: "b",
          label:
            "Replace all mocks with live calls to the third-party sandbox on every single pull request.",
          good: "Validates real third-party responses and signatures directly on every change.",
          bad: "Exposes CI to external outages, rate limits, slow round trips, and shared-state flakiness.",
        },
        {
          optionId: "c",
          label:
            "Keep hand-written static mocks only and rely on production monitoring to catch future payload changes.",
          good: "Keeps test execution extremely fast and completely isolated from external dependencies.",
          bad: "Virtually guarantees repeated payload-drift outages because mocks only validate the team's assumptions.",
        },
      ],
    },
  },
  {
    id: "qa-p1-10",
    role: "tester_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "After a minor outage, engineering leadership proposes enforcing a strict CI gate requiring 90% line coverage across every repository before any PR can merge.",
    prompt:
      "Is a 90% line-coverage threshold a reliable primary indicator of release quality?",
    feedback: {
      recommended:
        "No. Line coverage measures which lines executed during tests, not whether assertions were meaningful, edge cases were checked, or critical user flows work together.",
      good: "Treating coverage as a diagnostic signal for untested risk areas—paired with mutation checks, assertion review, and defect escape metrics—improves quality without triggering vanity tests.",
      bad: "Mandating a rigid 90% gate incentivizes low-value assertion-free tests that execute lines just to pass CI while leaving critical business logic vulnerable.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Creates a simple, automated baseline that surfaces completely untested files and modules.",
          bad: "Confuses executed code with verified behavior and encourages gaming the metric with weak tests.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Directs team effort toward high-risk behavior, meaningful assertions, and escaped-defect trends instead of vanity metrics.",
          bad: "Requires slightly more judgment during code review than a single automated pass/fail number.",
        },
      ],
    },
  },
  {
    id: "qa-p1-11",
    role: "tester_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "During an exploratory testing session two days before launch, you notice the new password-reset endpoint responds in 15ms for unknown emails and 180ms for valid emails, and allows unlimited rapid requests from the same IP.",
    prompt:
      "What two security risks do you immediately flag in your bug report, and what concrete fix criteria do you request before sign-off?",
    feedback: {
      recommended:
        "Flag (1) account enumeration via timing/response side channel and (2) missing rate limiting enabling brute-force or email-flooding abuse. Request uniform responses and normalized latency (or async dispatch), plus per-IP/per-account rate limiting returning HTTP 429 before launch.",
      good: "Connecting observable timing differences to abuse scenarios and defining testable acceptance criteria gives backend engineers an unambiguous remediation target.",
      bad: "Logging it solely as a 'slow API performance bug' misses the security exposure completely and risks shipping an exploitable endpoint.",
    },
  },
  {
    id: "qa-p1-12",
    role: "tester_engineer",
    theme: "problem_solving",
    format: "single_choice",
    context:
      "You are designing test cases for a new multi-currency invoice engine that splits subtotal amounts across three line items and applies a percentage discount before tax. Customers can pay in USD (2 decimals), JPY (0 decimals), and KWD (3 decimals).",
    prompt:
      "Which set of test inputs gives you the highest probability of catching rounding and financial bugs?",
    options: [
      {
        id: "a",
        label:
          "Whole-number subtotals like $100.00, ¥1000, and 100.000 KWD with a 10% discount to keep manual verification fast.",
      },
      {
        id: "b",
        label:
          "Repeating-decimal splits (e.g., $10.00 / 3), zero-decimal currencies (JPY), 3-decimal currencies (KWD), 0% and 100% discounts, and verifying sum-of-lines strictly equals the invoice total.",
      },
      {
        id: "c",
        label:
          "Randomly generated USD amounts between $1 and $10,000 run through the checkout UI five times.",
      },
    ],
    feedback: {
      recommended:
        "Option b targets exact boundary and precision invariants: penny/fils remainder allocation, non-2-decimal currency formatting, zero/full discount boundaries, and conservation of money across line items.",
      good: "Testing mathematical invariants across currency exponents catches IEEE-754 floating-point drift and off-by-one-cent discrepancies that silently break accounting reconciliation.",
      bad: "Clean round numbers hide remainder bugs, and a handful of random USD runs will never exercise JPY or KWD decimal exponents.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Whole-number subtotals like $100.00, ¥1000, and 100.000 KWD with a 10% discount to keep manual verification fast.",
          good: "Establishes a quick sanity check that basic percentage math executes.",
          bad: "Virtually blind to rounding modes, remainder distribution, and floating-point representation errors.",
        },
        {
          optionId: "b",
          label:
            "Repeating-decimal splits (e.g., $10.00 / 3), zero-decimal currencies (JPY), 3-decimal currencies (KWD), 0% and 100% discounts, and verifying sum-of-lines strictly equals the invoice total.",
          good: "Directly exercises precision boundaries and enforces an accounting invariant across every currency exponent.",
          bad: "Takes careful fixture setup and clear specification of the expected rounding rule (half-up vs banker's rounding).",
        },
        {
          optionId: "c",
          label:
            "Randomly generated USD amounts between $1 and $10,000 run through the checkout UI five times.",
          good: "Introduces minor variety across typical dollar orders.",
          bad: "Completely skips non-USD decimal rules and makes failures hard to reproduce deterministically.",
        },
      ],
    },
  },
  {
    id: "qa-p1-13",
    role: "tester_engineer",
    theme: "strategic_thinking",
    format: "yes_no",
    context:
      "Your organization runs 12 independently deployed microservices. Over the last two months, four production incidents were caused by breaking API field renames that passed each service's isolated unit tests but failed at runtime.",
    prompt:
      "Should you propose introducing consumer-driven contract testing (e.g., Pact) between those services?",
    feedback: {
      recommended:
        "Yes. Consumer-driven contract testing catches incompatible request/response assumptions at build time without spinning up a brittle, full-mesh staging environment for all 12 services.",
      good: "Pairing contract tests with schema checks and a thin set of end-to-end journeys directly eliminates field-rename regressions while keeping CI fast.",
      bad: "Relying solely on isolated unit tests leaves integration boundaries unverified, while trying to run all 12 services together for every PR creates massive environment bottlenecks.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Prevents breaking API changes independently of full staging availability and maps directly to the recurring incident pattern.",
          bad: "Requires team alignment on contract broker workflow and versioning discipline; won't verify deep business workflows by itself.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Avoids adding a new testing tool and broker infrastructure if OpenAPI diff checks already cover the risk.",
          bad: "Leaves the team exposed to subtle consumer-expectation mismatches that static unit tests never catch.",
        },
      ],
    },
  },
  {
    id: "qa-p1-14",
    role: "tester_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Currently, QA refreshes the staging database weekly using an anonymized dump of production data. A recent privacy audit flagged that free-text support notes and attachment metadata still occasionally leak PII, and the 40 GB dump takes hours to restore.",
    prompt:
      "How would you design a transition to synthetic test data while preserving realistic edge cases for testing?",
    feedback: {
      recommended:
        "Classify data shapes and production distributions (not raw rows), build seeded deterministic generators covering boundary cases (Unicode names, large accounts, expired states, nullables), run parallel validation to spot missing scenarios, and retire production dumps entirely.",
      good: "Strong answers balance compliance risk elimination with test realism—mentioning version-controlled seed scripts, anonymized schema telemetry, and repeatable reset times for CI and staging.",
      bad: "Weak answers assume 'just generate Faker names' is enough for complex relational data or propose keeping production dumps with slightly stronger regex scrubbing.",
    },
  },
  {
    id: "qa-p1-15",
    role: "tester_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Automated axe-core checks run on your redesigned settings page and report zero violations. However, during a quick manual keyboard test, you discover that opening the 'Delete Account' confirmation dialog does not trap focus inside the modal, and pressing Escape does nothing.",
    prompt: "How should you report and gate this release?",
    options: [
      {
        id: "a",
        label:
          "Mark accessibility testing as passed because axe-core returned zero errors and keyboard focus trapping is an enhancement.",
      },
      {
        id: "b",
        label:
          "Block sign-off for the settings redesign until focus trapping, Escape dismissal, and focus return are fixed, and document why automated checks alone miss keyboard/screen-reader usability.",
      },
      {
        id: "c",
        label:
          "Log the issue as a backlog enhancement without notifying product because most desktop users use a mouse.",
      },
    ],
    feedback: {
      recommended:
        "Option b treats keyboard operability as a core functional and accessibility requirement. Automated tools typically catch only around a third of WCAG issues; broken modal focus traps leave keyboard and screen-reader users stuck.",
      good: "Pairing automated static checks with targeted manual keyboard/screen-reader verification ensures real accessibility compliance on critical dialogs like destructive account actions.",
      bad: "Equating 'zero axe errors' with 'accessible' allows severe barriers to ship on destructive workflows where accidental or blocked actions cause real harm.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Mark accessibility testing as passed because axe-core returned zero errors and keyboard focus trapping is an enhancement.",
          good: "Relies on a consistent automated tool result with minimal immediate delay.",
          bad: "Ignores a genuine WCAG keyboard-navigation failure on a destructive account flow.",
        },
        {
          optionId: "b",
          label:
            "Block sign-off for the settings redesign until focus trapping, Escape dismissal, and focus return are fixed, and document why automated checks alone miss keyboard/screen-reader usability.",
          good: "Protects keyboard and assistive-tech users and reinforces accurate expectations around automated a11y coverage.",
          bad: "Introduces a short remediation delay before shipping the redesigned modal.",
        },
        {
          optionId: "c",
          label:
            "Log the issue as a backlog enhancement without notifying product because most desktop users use a mouse.",
          good: "Avoids slowing down the current sprint delivery.",
          bad: "Systematically excludes keyboard users and creates legal/compliance exposure on a core account action.",
        },
      ],
    },
  },
  {
    id: "qa-p1-16",
    role: "tester_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "Your team experienced two production rollbacks in the past month. Post-mortems revealed that 'QA approved' meant different things to different people: once a dev merged without waiting for load tests, and once a staging feature flag hid a broken migration.",
    prompt:
      "Draft concise, objective release sign-off criteria that engineering, product, and QA can all agree to enforce before deploying to production.",
    feedback: {
      recommended:
        "Include objective entry/exit gates: CI required checks green, zero open Sev-1/Sev-2 defects (or formally waived known issues), critical-path smoke tests verified with production-matching feature flags, rollback/migration rehearsal completed, and post-deploy observability checks armed with an owner.",
      good: "Clear, binary criteria remove ambiguity from 'QA approved', distribute accountability across engineering and product, and tie sign-off directly to the failure modes seen in recent rollbacks.",
      bad: "Vague phrases like 'thoroughly tested' or 'looks good in staging' repeat the exact ambiguity that caused the two incidents.",
    },
  },
  {
    id: "qa-p1-17",
    role: "tester_engineer",
    theme: "resource_allocation",
    format: "yes_no",
    context:
      "Following a traffic spike slowdown, a stakeholder asks you to run the full 25-minute peak-load k6 test suite (simulating 5,000 concurrent users) on every pull request in CI.",
    prompt:
      "Should you wire the full 25-minute peak-load suite into every pull request check?",
    feedback: {
      recommended:
        "No. Running expensive full-scale load tests on every PR destroys developer feedback loops, inflates cloud costs, and creates noisy results on shared runners. Run lightweight performance budgets/micro-benchmarks on PRs and full peak-load suites nightly or on pre-release candidates.",
      good: "Tiering performance verification preserves rapid PR iteration while still catching latency regressions and saturation ceilings before production releases.",
      bad: "Blocking every typo fix and UI tweak behind a 25-minute load test motivates teams to disable the check altogether within weeks.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Detects throughput and memory regressions at the earliest possible commit before merge.",
          bad: "Slows CI drastically, drives up cloud load-generator costs, and yields unreliable numbers on ephemeral PR environments.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Keeps PR checks fast while placing heavy load tests on dedicated, production-like environments on a nightly/release cadence.",
          bad: "Means a severe performance regression introduced mid-week might only surface in the nightly run rather than on the exact PR.",
        },
      ],
    },
  },
  {
    id: "qa-p1-18",
    role: "tester_engineer",
    theme: "prioritization",
    format: "single_choice",
    context:
      "A sprint ends tomorrow and a developer just delivered a new endpoint allowing authenticated users to upload PDF invoices up to 10 MB for storage and preview. You have 90 minutes for negative and security testing.",
    prompt: "Which negative/security checks do you prioritize first?",
    options: [
      {
        id: "a",
        label:
          "Upload an SVG/HTML file renamed to `.pdf`, test path traversal filenames (`../../evil.pdf`), exceed the 10 MB limit, and verify User A cannot download User B's uploaded invoice ID.",
      },
      {
        id: "b",
        label:
          "Verify the drag-and-drop border highlight color, check upload button hover states across three browsers, and test a 1 KB valid PDF.",
      },
      {
        id: "c",
        label:
          "Spend the entire 90 minutes fuzzing the PDF metadata creation date field with random emoji strings.",
      },
    ],
    feedback: {
      recommended:
        "Option a hits the highest-impact file-upload vulnerabilities: disguised executable/XSS content, path traversal, resource exhaustion (oversized files), and broken object-level authorization (IDOR).",
      good: "Prioritizing server-side file validation and authorization boundaries catches exploitable flaws that client-side extensions and happy-path checks completely miss.",
      bad: "Spending a tight security window on cosmetic states or narrow metadata fuzzing leaves classic upload and access-control holes wide open.",
      choiceBreakdown: [
        {
          optionId: "a",
          label:
            "Upload an SVG/HTML file renamed to `.pdf`, test path traversal filenames (`../../evil.pdf`), exceed the 10 MB limit, and verify User A cannot download User B's uploaded invoice ID.",
          good: "Targets the top OWASP risks for file uploads—content spoofing, path traversal, DoS sizing, and cross-tenant access.",
          bad: "Assumes you also follow up afterward with malware-scanning and storage-permission configuration review.",
        },
        {
          optionId: "b",
          label:
            "Verify the drag-and-drop border highlight color, check upload button hover states across three browsers, and test a 1 KB valid PDF.",
          good: "Confirms basic happy-path UI polish for legitimate users.",
          bad: "Provides zero protection against malicious uploads, oversized payloads, or broken tenant isolation.",
        },
        {
          optionId: "c",
          label:
            "Spend the entire 90 minutes fuzzing the PDF metadata creation date field with random emoji strings.",
          good: "Might uncover a niche encoding issue in a downstream parser.",
          bad: "Poor risk-to-time ratio compared to authorization, MIME-type spoofing, and upload size enforcement.",
        },
      ],
    },
  },
  {
    id: "qa-p1-19",
    role: "tester_engineer",
    theme: "trade_off",
    format: "long_text",
    context:
      "Your frontend team is rolling out a refreshed design system across 40 reusable components. Half the team wants strict pixel-diff screenshot tests in CI; the other half wants DOM/ARIA snapshot assertions only.",
    prompt:
      "Compare the trade-offs of both approaches and recommend a pragmatic testing split for the design system rollout.",
    feedback: {
      recommended:
        "Use DOM/accessibility role assertions for behavioral states, semantics, and keyboard interactions (fast, low flake), and reserve controlled pixel-diff visual regression (pinned browser container, masked dynamic text/timestamps) for core visual primitives and key page compositions.",
      good: "Recognizing where pixel diffs shine (CSS cascade breaks, clipping, contrast shifts) versus where they hurt (font-hinting noise, churn during copy updates) leads to maintainable confidence.",
      bad: "Going 100% pixel-diff creates constant approval fatigue, while relying solely on DOM snapshots completely misses broken layouts, overlapping z-indexes, and invisible text.",
    },
  },
  {
    id: "qa-p1-20",
    role: "tester_engineer",
    theme: "evaluation",
    format: "short_text",
    context:
      "Over the last two quarters, the number of Jira bugs logged per sprint jumped by 35%. A director concludes that engineering quality is declining and suggests freezing feature work immediately.",
    prompt:
      "What additional metrics or breakdown do you inspect before deciding whether product quality actually dropped?",
    feedback: {
      recommended:
        "Segment bugs by discovery stage (pre-merge/QA vs production escaped), severity, area/component, and duplicate/invalid rate. Check whether the increase comes from new QA hires, better telemetry, or exploratory testing catching defects earlier—rather than more severe outages reaching customers.",
      good: "Distinguishing detection efficiency from escaped customer impact prevents punishing teams for finding bugs early before they hit production.",
      bad: "Treating raw ticket count as a proxy for poor quality incentivizes teams to hide defects in Slack threads rather than logging them cleanly.",
    },
  },
  {
    id: "qa-p1-21",
    role: "tester_engineer",
    theme: "situational",
    format: "yes_no",
    context:
      "Two enterprise customers reported rare missing line items on exported CSV invoices. A developer spent 20 minutes testing locally, could not reproduce it, and closed the bug ticket as 'Cannot Reproduce.'",
    prompt:
      "Should you accept closing this data-integrity ticket as 'Cannot Reproduce' right now?",
    feedback: {
      recommended:
        "No. Data-integrity bugs reported by multiple customers cannot be dismissed after a brief local check. Reopen the ticket as 'Needs Investigation,' correlate customer timestamps with server logs/DB queries, check concurrency or pagination cursors, and add diagnostic logging if the trigger remains unclear.",
      good: "Treating multi-customer data loss as high-signal protects financial accuracy and avoids silent recurring corruption.",
      bad: "Closing customer-reported missing financial data because a local seed database didn't trigger it erodes customer trust and delays finding race conditions or data-scale bugs.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Keeps the sprint board tidy when no immediate reproduction steps exist.",
          bad: "Leaves active financial data corruption unresolved and signals to customers and support that intermittent bugs are ignored.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Protects data integrity by pushing for log correlation, production-scale reproduction attempts, and defensive telemetry.",
          bad: "Consumes investigation time during the sprint even when the root cause may take several days to isolate.",
        },
      ],
    },
  },
  {
    id: "qa-p1-22",
    role: "tester_engineer",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Next release includes a database migration splitting a single `full_name` column into `first_name` and `last_name` on a 50-million-row `users` table with zero-downtime deployment (old and new app pods running simultaneously during rollout).",
    prompt:
      "Design your verification plan covering data accuracy, backward compatibility, concurrency, and rollback safety.",
    feedback: {
      recommended:
        "Verify an expand-and-contract sequence: (1) additive migration adds nullable columns with dual-write compatibility, (2) test edge cases in backfill (single-word names, middle names, Unicode, trailing spaces, nulls), (3) simulate concurrent reads/writes from both old and new pod versions for lock contention and lag, (4) verify row counts/checksums before switching reads, and (5) rehearse rollback to the previous app version without data loss.",
      good: "Explicitly testing mixed-version compatibility and locking behavior prevents outages that never show up in an empty single-pod staging database.",
      bad: "Running the migration once on a 100-row dev table misses table locks, backfill duration, partial-name parsing errors, and old-pod write loss.",
    },
  },
  {
    id: "qa-p1-23",
    role: "tester_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your checkout flow now depends on 8 independent boolean feature flags, yielding 256 possible combinations. QA cannot manually or automatically test every combination on every release.",
    prompt:
      "How do you structure your feature-flag testing strategy to prevent combinatorial explosion while still catching flag-interaction bugs?",
    feedback: {
      recommended:
        "Always test the two anchor states (current production defaults and all next-release flags enabled), use pairwise/combinatorial sampling for flags that share code paths or state, enforce strict flag expiry/cleanup SLAs so old flags are removed promptly, and log active flag sets in error telemetry.",
      good: "Testing realistic production defaults plus targeted pairwise interactions catches most cross-flag conflicts while driving down the total number of live flags over time.",
      bad: "Testing only 'all flags off' or 'all flags on' misses real customer cohorts running mixed configurations, while attempting all 256 permutations wastes CI budget.",
    },
  },
  {
    id: "qa-p1-24",
    role: "tester_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "Your product is launching a major navigation redesign. 30% of paying customers use non-English locales including German (longer strings) and Arabic (right-to-left layout). A stakeholder asks to defer all localization and RTL testing until two sprints after the English GA release.",
    prompt:
      "Should you agree to defer localization and RTL testing for a global GA launch?",
    feedback: {
      recommended:
        "No. Deferring i18n/RTL verification when 30% of paying users depend on those locales risks broken navigation, clipped buttons, and reversed icons on launch day. At minimum, run pseudo-localization/long-string checks and a focused RTL smoke pass before GA.",
      good: "Right-sizing pre-launch checks for affected locales protects existing paying customers without delaying the entire release for minor translation tweaks.",
      bad: "Shipping a navigation redesign completely untested in German and Arabic invites immediate support spikes and churn from a third of the customer base.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good: "Speeds up the English-only verification checklist for the immediate target date.",
          bad: "Directly exposes 30% of paying customers to broken menus, truncated labels, and unusable RTL layouts on launch day.",
        },
        {
          optionId: "no",
          label: "No",
          good: "Protects a major paying customer segment with proportionate pre-launch checks on string expansion and RTL mirroring.",
          bad: "Requires allocating a slice of pre-launch QA capacity and staging test accounts set to target locales.",
        },
      ],
    },
  },
  {
    id: "qa-p1-25",
    role: "tester_engineer",
    theme: "decision_making",
    format: "short_text",
    context:
      "You are running a 90-minute time-boxed exploratory testing charter on a newly rewritten subscription-billing proration module. No scripted test cases exist yet.",
    prompt:
      "What observable exit criteria tell you whether the charter is ready to close with confidence or needs a follow-up session?",
    feedback: {
      recommended:
        "Close when the core risk heuristics are exercised (mid-cycle upgrade/downgrade, cancellation + reactivation, coupon interaction, timezone/end-of-month boundary), all discovered issues are logged with reproduction steps, and the final 20 minutes reveal no new severe risks. Extend if critical states remain unexplored, blocking bugs prevented coverage, or new anomalies are still surfacing rapidly.",
      good: "Clear, risk-based exit criteria keep exploratory testing disciplined, auditable, and tied to actual product behavior rather than clock-watching alone.",
      bad: "Ending purely because the timer hit 90 minutes—without recording explored risks or unresolved questions—leaves stakeholders guessing what was actually covered.",
    },
  },
  {
    id: "qa-p1-26",
    role: "tester_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "For three straight sprints, defects escaped to production with the post-mortem note 'worked in QA, failed in prod.' Root causes turned out to be mismatched Node runtime versions, missing Redis eviction policies, and stale environment variables in the long-lived QA environment.",
    prompt:
      "Propose a sustainable plan to eliminate environment drift between QA and production and keep the two environments aligned long-term.",
    feedback: {
      recommended:
        "Treat QA environments as versioned infrastructure-as-code built from the same container images, runtime versions, and configuration schemas as production (differing only in scale and secrets). Replace long-lived snowflake staging setups with ephemeral or regularly rebuilt environments, run automated config-parity diffs in CI, and assign shared ownership between DevOps and QA.",
      good: "Fixing environment drift structurally—through reproducible IaC, parity checks, and automated teardown—eliminates an entire class of false-green QA sign-offs.",
      bad: "Publishing a manual wiki checklist for engineers to 'remember to update QA env vars' drifts back out of sync within weeks.",
    },
  },
];
