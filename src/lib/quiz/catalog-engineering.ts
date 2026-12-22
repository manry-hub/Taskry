import type { QuizDefinition } from "@/types/quiz";

export const ENGINEERING_QUIZZES: QuizDefinition[] = [
  {
    id: "role-software-engineer",
    role: "software_engineer",
    title: "Software Engineer",
    description:
      "Navigate release risks, technical abstractions, code quality trade-offs, and debugging clarity.",
    questions: [
      {
        id: "se-q1-situational",
        role: "software_engineer",
        theme: "situational",
        format: "single_choice",
        context:
          "You spot a subtle race condition in a billing path two hours before a high-profile launch. Automated tests are green, and the team is already celebrating.",
        prompt: "What is your immediate first move?",
        options: [
          { id: "a", label: "Raise the exact failure scenario with the release owner and recommend pausing the billing path." },
          { id: "b", label: "Ship on schedule, add extra logging around billing, and monitor closely after launch." },
          { id: "c", label: "Wrap the risky branch behind a feature flag so the rest of the launch can proceed safely." },
        ],
        feedback: {
          recommended:
            "Option A or C: surface the concrete risk immediately to the release owner so the team can make an informed go/no-go decision — ideally isolating only the risky branch with a feature flag.",
          good:
            "Raising high-severity billing risks early protects customer trust, revenue accuracy, and team credibility.",
          bad:
            "Silently shipping a known race condition can cause duplicate charges or corrupted ledgers that are far costlier to reconcile than a short delay.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Raise the failure scenario and recommend pausing",
              good: "Prevents silent billing corruption and puts accountability on an informed release decision.",
              bad: "May delay the launch window and create short-term pressure from stakeholders.",
            },
            {
              optionId: "b",
              label: "Ship on schedule and rely on monitoring",
              good: "Preserves the planned launch date and avoids last-minute release churn.",
              bad: "Monitoring detects damage only after real customers are affected; billing bugs are painful to unwind.",
            },
            {
              optionId: "c",
              label: "Guard the risky branch with a feature flag",
              good: "Reduces blast radius while letting unrelated launch features go live on time.",
              bad: "Rushing a flag two hours before release introduces a small chance of misconfiguration if untested.",
            },
          ],
        },
      },
      {
        id: "se-q2-trade-off",
        role: "software_engineer",
        theme: "trade_off",
        format: "yes_no",
        context:
          "You can ship an internal API in three days by duplicating a small validation helper, or spend two extra weeks designing a shared abstraction other teams might reuse later.",
        prompt: "Would you duplicate the helper now and ship in three days?",
        feedback: {
          recommended:
            "Yes is usually stronger when reuse is speculative ('might reuse later'). Duplicating a small helper keeps delivery fast until three real use cases reveal the right abstraction.",
          good:
            "Shipping early delivers business value and lets real usage inform whether a shared abstraction is genuinely needed.",
          bad:
            "Premature abstractions lock multiple teams into the wrong contract and add cognitive overhead before requirements stabilize.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — duplicate and ship in three days",
              good: "Fast feedback, simpler code today, and zero risk of designing the wrong shared API.",
              bad: "If validation rules change soon, you have to remember to update both copies.",
            },
            {
              optionId: "no",
              label: "No — invest two weeks in a shared abstraction",
              good: "Establishes a single source of truth immediately if reuse is guaranteed across several services.",
              bad: "Delays delivery for a hypothetical need and risks over-engineering an inflexible interface.",
            },
          ],
        },
      },
      {
        id: "se-q3-prioritization",
        role: "software_engineer",
        theme: "prioritization",
        format: "short_text",
        context:
          "During a sprint you discover three issues: a flaky unit test, a slow query affecting 5% of users, and a missing input check on a public form.",
        prompt: "Which one do you fix first, and what is your one-line reason?",
        feedback: {
          recommended:
            "Prioritize the missing input check on the public form first because security/data integrity defects carry the highest irreversible risk, followed by the slow query, then the flaky test.",
          good:
            "Framing priority by blast radius, user impact, and security risk produces clear, defensible ordering.",
          bad:
            "Picking the easiest fix (flaky test) purely to close a ticket fast leaves live security and performance risks exposed.",
        },
      },
      {
        id: "se-q4-problem-solving",
        role: "software_engineer",
        theme: "problem_solving",
        format: "long_text",
        context:
          "A legacy module you inherited has zero tests, unclear side effects, and needs a small behavior change before Friday.",
        prompt: "Describe your step-by-step plan to change it safely without rewriting the entire module.",
        feedback: {
          recommended:
            "Write characterization tests locking in current behavior first, isolate the smallest seam around the change, make the minimal edit, verify edge cases, and add a targeted regression test.",
          good:
            "Combining characterization tests with minimal surgical edits prevents silent regressions while hitting Friday's deadline.",
          bad:
            "Refactoring unrelated code or editing blindly without pinning existing behavior frequently introduces hidden production bugs.",
        },
      },
    ],
  },
  {
    id: "role-frontend-engineer",
    role: "frontend_engineer",
    title: "Frontend Engineer",
    description:
      "Balance UI polish, accessibility, performance budgets, state architecture, and design handoffs.",
    questions: [
      {
        id: "fe-q1-trade-off",
        role: "frontend_engineer",
        theme: "trade_off",
        format: "single_choice",
        context:
          "Design asks for a full-bleed animated chart library on the dashboard home screen, which adds 380 KB gzipped to the initial bundle and slows mobile LCP by 1.8 seconds.",
        prompt: "How do you proceed?",
        options: [
          { id: "a", label: "Implement the requested library right away on the initial route to match the mockup 1:1." },
          { id: "b", label: "Lazy-load the chart with a lightweight skeleton fallback and measure mobile Core Web Vitals." },
          { id: "c", label: "Replace it with a compact native SVG/CSS chart or smaller library after aligning with Design." },
        ],
        feedback: {
          recommended:
            "Option B or C: protect initial load speed by lazy-loading heavy visualization code or aligning with Design on a lighter alternative that preserves the core user insight.",
          good:
            "Treating performance budgets and mobile LCP as part of product quality keeps the UI fast for real users on slower devices.",
          bad:
            "Shipping a 380 KB chart eagerly degrades perceived speed, conversion, and mobile experience for every visit.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Ship the heavy library eagerly",
              good: "Delivers exact visual parity with minimal negotiation time.",
              bad: "Hurts mobile LCP, increases JS parse time, and bloats initial bundle for users who never scroll to the chart.",
            },
            {
              optionId: "b",
              label: "Lazy-load with a skeleton fallback",
              good: "Keeps the critical path fast while still honoring the rich visualization once ready.",
              bad: "Must size the skeleton carefully to avoid layout shift (CLS) when the chart hydrates.",
            },
            {
              optionId: "c",
              label: "Align with Design on a lighter alternative",
              good: "Best long-term bundle footprint and instant rendering across all devices.",
              bad: "May require extra design iteration and compromise on decorative animation features.",
            },
          ],
        },
      },
      {
        id: "fe-q2-decision-making",
        role: "frontend_engineer",
        theme: "decision_making",
        format: "yes_no",
        context:
          "A marketing deadline is tomorrow, and a custom modal component still lacks keyboard focus trapping and Escape-to-close support.",
        prompt: "Would you ship the modal without keyboard accessibility and fix it next week?",
        feedback: {
          recommended:
            "No — basic keyboard accessibility (Escape, focus trap, visible focus ring) takes very little time using native <dialog> or existing primitives and avoids shipping an unusable component for keyboard and screen-reader users.",
          good:
            "Catching accessibility gaps before launch keeps compliance intact and delivers a better experience for power users too.",
          bad:
            "Deferring core keyboard support often turns into permanent debt and locks out users who rely on assistive technology.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — ship tomorrow and patch next week",
              good: "Hits the marketing launch date without delaying release.",
              bad: "Ships a broken interaction for keyboard/assistive-tech users and risks accessibility regressions or complaints.",
            },
            {
              optionId: "no",
              label: "No — add Escape and focus handling first",
              good: "Delivers an inclusive, production-ready dialog on day one.",
              bad: "Requires focused effort before release, though usually far smaller than expected.",
            },
          ],
        },
      },
      {
        id: "fe-q3-evaluation",
        role: "frontend_engineer",
        theme: "evaluation",
        format: "short_text",
        context:
          "After refactoring a multi-step checkout form, bug reports drop, yet support still gets tickets saying 'the page jumped when I clicked Pay'.",
        prompt: "What specific browser metric or root cause would you inspect first?",
        feedback: {
          recommended:
            "Inspect Cumulative Layout Shift (CLS) and dynamic elements injecting above the Pay button (validation banners, late-loading fonts/images, or shipping fee rows) without reserved height.",
          good:
            "Connecting qualitative user complaints directly to CLS and layout-thrashing DOM updates finds the real fix quickly.",
          bad:
            "Assuming it is a React re-render or button styling issue without checking layout shifts wastes debugging time.",
        },
      },
      {
        id: "fe-q4-problem-solving",
        role: "frontend_engineer",
        theme: "problem_solving",
        format: "long_text",
        context:
          "Users on flaky mobile networks complain that toggling a task's status feels sluggish, and occasionally reverts unexpectedly after two quick taps.",
        prompt: "Explain how you would design optimistic updates and stale-response handling to make the UI feel instant and reliable.",
        feedback: {
          recommended:
            "Apply optimistic local state immediately with a monotonic version/request token per item, serialize or cancel stale in-flight requests, keep rollback snapshots on true failures, and surface a clear retry state without silently overwriting newer taps.",
          good:
            "Instant visual feedback paired with deterministic race-condition guards delivers native-app responsiveness.",
          bad:
            "Firing naive parallel requests without ordering guards lets older responses overwrite newer user intent.",
        },
      },
    ],
  },
  {
    id: "role-backend-engineer",
    role: "backend_engineer",
    title: "Backend Engineer",
    description:
      "Reason through API contracts, data integrity, idempotency, schema migrations, and query performance.",
    questions: [
      {
        id: "be-q1-risk-assessment",
        role: "backend_engineer",
        theme: "risk_assessment",
        format: "single_choice",
        context:
          "You need to rename a widely used database column in production where both old and new application containers run concurrently during rolling deploys.",
        prompt: "Which migration strategy do you choose?",
        options: [
          { id: "a", label: "Run a single ALTER TABLE RENAME COLUMN right before deploying the new containers." },
          { id: "b", label: "Use expand-and-contract: add the new column, dual-write, backfill, switch reads, then drop the old column later." },
          { id: "c", label: "Schedule full downtime so old and new versions never overlap." },
        ],
        feedback: {
          recommended:
            "Option B (expand-and-contract): keeps zero-downtime rolling deploys safe and makes rollback trivial because old and new containers remain compatible.",
          good:
            "Decoupling schema evolution from application cutover eliminates deploy-window outages.",
          bad:
            "In-place renames break every running instance still querying the old column name, causing immediate 500 errors.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Single RENAME COLUMN before deploy",
              good: "Fastest SQL statement in isolation.",
              bad: "Breaks old containers during rollout and makes instant rollback impossible.",
            },
            {
              optionId: "b",
              label: "Expand-and-contract migration",
              good: "Zero downtime, safe rollback, and clean verification before dropping the legacy column.",
              bad: "Takes multiple small deploy steps and brief extra storage during transition.",
            },
            {
              optionId: "c",
              label: "Scheduled full downtime",
              good: "Avoids concurrent version mismatch logic.",
              bad: "Unnecessary user-facing outage for a problem that can be solved online.",
            },
          ],
        },
      },
      {
        id: "be-q2-decision-making",
        role: "backend_engineer",
        theme: "decision_making",
        format: "yes_no",
        context:
          "An external payment webhook occasionally retries delivery when your server responds slower than 3 seconds.",
        prompt: "Would you process webhook events without enforcing an idempotency key or unique event ID check?",
        feedback: {
          recommended:
            "No — network retries are guaranteed in distributed systems. Storing processed event IDs with a unique constraint makes handlers idempotent and prevents double-crediting or duplicate emails.",
          good:
            "Treating at-least-once delivery as the norm prevents subtle financial and state-corruption bugs.",
          bad:
            "Assuming webhooks fire exactly once guarantees duplicate side effects under load or transient timeouts.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — skip idempotency checks",
              good: "Slightly less code on day one.",
              bad: "Causes duplicate charges, ledger entries, or fulfillment actions whenever a retry hits.",
            },
            {
              optionId: "no",
              label: "No — enforce idempotency with unique event IDs",
              good: "Safe retries, predictable state transitions, and simpler incident recovery.",
              bad: "Adds a small lookup table/constraint and needs clear retention policy.",
            },
          ],
        },
      },
      {
        id: "be-q3-prioritization",
        role: "backend_engineer",
        theme: "prioritization",
        format: "short_text",
        context:
          "A single GET endpoint suddenly spikes from 80 ms to 2.4 s p95 after a table grew from 10k to 5M rows.",
        prompt: "What is the very first diagnostic command or artifact you check?",
        feedback: {
          recommended:
            "Check EXPLAIN ANALYZE on the slow SQL query (and active index usage) to distinguish a sequential scan, missing composite index, or N+1 query pattern.",
          good:
            "Measuring actual query execution plans avoids guessing and points straight to the bottleneck.",
          bad:
            "Blindly adding Redis caching or scaling CPU masks inefficient queries and risks stale data.",
        },
      },
      {
        id: "be-q4-strategic-thinking",
        role: "backend_engineer",
        theme: "strategic_thinking",
        format: "long_text",
        context:
          "Your REST API is now consumed by both your web app and third-party automation scripts. A stakeholder wants to remove a field and change a status enum value.",
        prompt: "How would you evolve this API safely without breaking existing clients?",
        feedback: {
          recommended:
            "Preserve backward compatibility by keeping existing fields/enums until a versioned deprecation window passes, add the new fields in parallel, document deprecation dates and headers, monitor traffic to old fields, and only remove them on a major version boundary once usage drops to zero.",
          good:
            "Clear deprecation lifecycles protect external integrations and prevent emergency rollbacks.",
          bad:
            "Breaking JSON contracts in place erodes developer trust and turns routine releases into customer outages.",
        },
      },
    ],
  },
  {
    id: "role-tester-engineer",
    role: "tester_engineer",
    title: "Tester Engineer",
    description:
      "Sharpen risk-based testing, bug triage, test pyramid judgment, automation ROI, and release confidence.",
    questions: [
      {
        id: "qa-q1-prioritization",
        role: "tester_engineer",
        theme: "prioritization",
        format: "single_choice",
        context:
          "A hotfix touches authentication token refresh and you only have 90 minutes before release.",
        prompt: "Where do you focus your testing window?",
        options: [
          { id: "a", label: "Run the entire end-to-end regression suite for unrelated marketing and settings pages." },
          { id: "b", label: "Run risk-based checks on login, token expiry/refresh, revoked sessions, concurrent tabs, and error handling." },
          { id: "c", label: "Do a quick manual happy-path login once and approve the release." },
        ],
        feedback: {
          recommended:
            "Option B: risk-based testing concentrated on the changed auth boundary and high-severity failure modes maximizes defect detection inside a tight window.",
          good:
            "Aligning test depth with change risk and blast radius catches the bugs that actually hurt users.",
          bad:
            "Happy-path-only checks miss expiry and concurrency bugs, while full unrelated regressions burn time without covering the risk.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Full unrelated E2E regression",
              good: "Broad confidence across untouched pages if time permits.",
              bad: "Too slow for a 90-minute hotfix window; risks timing out before testing the actual fix.",
            },
            {
              optionId: "b",
              label: "Risk-based auth boundary testing",
              good: "Directly targets expiry, revocation, and multi-tab edge cases where auth bugs hide.",
              bad: "Relies on good impact analysis so no hidden downstream caller is overlooked.",
            },
            {
              optionId: "c",
              label: "Single happy-path login check",
              good: "Fastest sign-off.",
              bad: "Virtually zero coverage of token refresh failures or security regressions.",
            },
          ],
        },
      },
      {
        id: "qa-q2-evaluation",
        role: "tester_engineer",
        theme: "evaluation",
        format: "yes_no",
        context:
          "An automated E2E test fails roughly 1 in 6 CI runs with a timeout, passes on retry, and engineers have started ignoring it.",
        prompt: "Would you leave the test in the blocking CI pipeline without quarantining or fixing it?",
        feedback: {
          recommended:
            "No — flaky blocking tests destroy team trust in CI and cause engineers to re-run or ignore real failures. Quarantine or fix the root cause (deterministic waits/data isolation) promptly.",
          good:
            "Keeping the blocking suite trustworthy ensures red builds always mean real risk.",
          bad:
            "Normalizing flaky retries trains teams to miss genuine regressions hiding behind noisy failures.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — keep it blocking and retry",
              good: "Avoids touching the test immediately.",
              bad: "Erodes CI credibility, wastes runner minutes, and slows every developer merge.",
            },
            {
              optionId: "no",
              label: "No — quarantine or fix the flakiness",
              good: "Restores fast, reliable signal and keeps merges moving smoothly.",
              bad: "Requires tracking the quarantined test with an owner so it actually gets repaired.",
            },
          ],
        },
      },
      {
        id: "qa-q3-situational",
        role: "tester_engineer",
        theme: "situational",
        format: "short_text",
        context:
          "You find a visual overlap bug on a rarely visited admin page right before a major launch. Core customer flows pass cleanly.",
        prompt: "How would you classify its severity vs. priority in one sentence?",
        feedback: {
          recommended:
            "Classify it as low-to-medium severity (cosmetic overlap, workaround exists) and low release priority (fix in a follow-up patch rather than blocking core launch).",
          good:
            "Separating severity (technical impact) from priority (business urgency) keeps triage objective and calm.",
          bad:
            "Marking every defect as Blocker creates alert fatigue and delays valuable releases unnecessarily.",
        },
      },
      {
        id: "qa-q4-problem-solving",
        role: "tester_engineer",
        theme: "problem_solving",
        format: "long_text",
        context:
          "A developer says 'works on my machine' after you report an intermittent checkout bug reported by two customers.",
        prompt: "Describe what evidence and steps you would gather to turn this into an actionable, reproducible bug report.",
        feedback: {
          recommended:
            "Document exact environment/device/browser versions, network conditions, account state, timestamps/correlation IDs, console/network logs, screen recording, and minimal reproduction steps — clearly distinguishing observed behavior from expected behavior.",
          good:
            "Concrete, reproducible artifacts shorten triage loops and build collaborative trust between QA and engineering.",
          bad:
            "Vague reports ('checkout sometimes fails') stall investigation and create friction across the team.",
        },
      },
    ],
  },
  {
    id: "role-devops-engineer",
    role: "devops_engineer",
    title: "DevOps Engineer",
    description:
      "Handle observability, incident response, deployment safety, infrastructure-as-code, and CI/CD reliability.",
    questions: [
      {
        id: "do-q1-risk-assessment",
        role: "devops_engineer",
        theme: "risk_assessment",
        format: "single_choice",
        context:
          "Error rate doubles immediately after a production deployment, and the root cause isn't obvious after 5 minutes of scanning logs.",
        prompt: "What is your primary move?",
        options: [
          { id: "a", label: "Keep digging into logs for another 30 minutes before deciding whether to roll back." },
          { id: "b", label: "Roll back to the last known good version immediately, restore stability, then investigate root cause offline." },
          { id: "c", label: "Restart all production pods to see if the error clears." },
        ],
        feedback: {
          recommended:
            "Option B: prioritize mean time to recovery (MTTR). Rolling back restores user service fast, preserving evidence for calm root-cause analysis afterward.",
          good:
            "Fast, low-ego rollbacks shrink incident duration and protect customer SLAs.",
          bad:
            "Debugging live while users suffer errors extends outage time; blind restarts can wipe useful crash evidence.",
          choiceBreakdown: [
            {
              optionId: "a",
              label: "Keep debugging live for 30 minutes",
              good: "Might pinpoint the bug in one pass if lucky.",
              bad: "Prolongs active outage and user impact unnecessarily.",
            },
            {
              optionId: "b",
              label: "Roll back first, debug offline",
              good: "Restores service fast while preserving logs and traces for proper diagnosis.",
              bad: "Only risky if the deploy included an irreversible database migration.",
            },
            {
              optionId: "c",
              label: "Restart all production pods",
              good: "Occasionally clears transient memory leaks.",
              bad: "Masks root cause, destroys volatile diagnostics, and can trigger thundering-herd spikes.",
            },
          ],
        },
      },
      {
        id: "do-q2-decision-making",
        role: "devops_engineer",
        theme: "decision_making",
        format: "yes_no",
        context:
          "A team asks for direct SSH and manual edit access to production Terraform-managed resources to 'speed up small tweaks'.",
        prompt: "Would you grant manual production write access outside the CI/CD pipeline?",
        feedback: {
          recommended:
            "No — out-of-band manual edits cause configuration drift, break auditability, and create fragile snowflakes that fail during the next deploy or disaster recovery.",
          good:
            "Enforcing changes through version control and automated pipelines keeps environments reproducible and auditable.",
          bad:
            "Manual prod edits trade short-term convenience for severe drift and harder recovery during emergencies.",
          choiceBreakdown: [
            {
              optionId: "yes",
              label: "Yes — allow direct manual tweaks",
              good: "Feels faster for one-off emergencies.",
              bad: "Introduces silent drift, bypasses peer review, and breaks future Terraform applies.",
            },
            {
              optionId: "no",
              label: "No — keep changes in IaC/CI/CD",
              good: "Full audit trail, peer review, and repeatable recovery across environments.",
              bad: "Means you should make sure the pipeline itself is fast enough not to frustrate teams.",
            },
          ],
        },
      },
      {
        id: "do-q3-evaluation",
        role: "devops_engineer",
        theme: "evaluation",
        format: "short_text",
        context:
          "Engineers get paged 15 times a week for CPU spikes that auto-resolve within two minutes without affecting users.",
        prompt: "What alerting principle fixes this alert fatigue?",
        feedback: {
          recommended:
            "Alert on user-facing symptoms (error rate, latency SLO burn rate) rather than noisy raw resource utilization spikes.",
          good:
            "Actionable symptom-based paging preserves on-call sleep and keeps genuine alerts urgent.",
          bad:
            "Paging on every transient CPU threshold trains responders to mute or ignore critical alerts.",
        },
      },
      {
        id: "do-q4-problem-solving",
        role: "devops_engineer",
        theme: "problem_solving",
        format: "long_text",
        context:
          "Production latency doubles every Monday morning right after the weekly analytics export starts, even though CPU stays below 55%.",
        prompt: "Describe the step-by-step approach you would take to diagnose and resolve the bottleneck without disrupting live users.",
        feedback: {
          recommended:
            "Correlate latency with DB I/O, disk/network saturation, lock waits, and connection pool metrics during the export window; offload heavy reads to a read replica or batch/rate-limit the export off-peak; and add monitoring so future spikes surface early.",
          good:
            "Checking I/O, locks, and queues beyond CPU catches the classic hidden causes of Monday-morning slowdowns.",
          bad:
            "Auto-scaling web pods blindly ignores database saturation and often makes contention even worse.",
        },
      },
    ],
  },
];
