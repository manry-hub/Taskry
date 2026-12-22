import type { QuizQuestion } from "@/types/quiz";

export const SOFTWARE_ENGINEER_PART1: QuizQuestion[] = [
  {
    id: "se-p1-01",
    role: "software_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "A senior teammate opens a 1,400-line PR two hours before sprint freeze. It fixes the target bug, but it also introduces a new state-management helper that bypasses the repository's established pattern.",
    prompt: "How do you handle this code review?",
    options: [
      {
        id: "a",
        label:
          "Approve to avoid blocking sprint freeze, and open a ticket to revisit the new helper next sprint.",
      },
      {
        id: "b",
        label:
          "Block the PR until the author splits the bug fix from the architectural change and explains the new pattern in an RFC.",
      },
      {
        id: "c",
        label:
          "Ask the author to extract only the bug fix for today's freeze, and pair on evaluating the helper afterward.",
      },
    ],
    feedback: {
      recommended:
        "Option C: protect the release window with a minimal bug fix while ensuring unreviewed architectural drift does not silently become the new default.",
      good:
        "Separating urgent fixes from structural changes keeps code reviews fast, focused, and fair without sacrificing long-term consistency.",
      bad:
        "Approving sweeping, unaligned patterns under deadline pressure normalizes bypasses and leaves the next developer maintaining two competing approaches.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Approve now and file a follow-up ticket",
          good: "Hits the sprint freeze with minimal immediate friction.",
          bad: "Follow-up refactors rarely get prioritized once new patterns are already merged and copied.",
        },
        {
          optionId: "b",
          label: "Block completely until split and RFC is written",
          good: "Upholds strict architectural discipline and reviewability.",
          bad: "Demanding a full RFC two hours before freeze can stall an important bug fix unnecessarily.",
        },
        {
          optionId: "c",
          label: "Land the isolated bug fix and review the helper separately",
          good: "Unblocks the sprint freeze while giving the architectural idea a proper, unhurried review.",
          bad: "Requires quick coordination from the author to cherry-pick or rebase the smaller diff.",
        },
      ],
    },
  },
  {
    id: "se-p1-02",
    role: "software_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A Node.js background worker grows from 300 MB to 1.8 GB over 14 hours before OOM-killing itself. An engineer proposes scheduling a Kubernetes pod restart every 6 hours so alerts stop waking the on-call rotation.",
    prompt: "Would you rely on scheduled pod restarts as the primary fix?",
    feedback: {
      recommended:
        "No. Scheduled restarts can serve briefly as a containment bridge while investigating, but they hide an active memory leak and risk dropping in-flight jobs.",
      good:
        "Treating restarts strictly as temporary mitigation while capturing heap snapshots addresses the root cause and protects worker reliability.",
      bad:
        "Normalizing scheduled restarts masks unbounded growth, breaks when traffic doubles, and causes silent message redelivery or truncated processing.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — schedule restarts every 6 hours as the primary fix",
          good: "Temporarily quiets OOM alerts with minimal immediate engineering effort.",
          bad: "Leaves the leak active; a sudden traffic spike can still crash pods well before the 6-hour mark.",
        },
        {
          optionId: "no",
          label: "No — capture heap diffs and fix the underlying retention path",
          good: "Eliminates the root cause, keeps memory predictable under load, and avoids masking regressions.",
          bad: "Requires dedicated debugging time up front (e.g., comparing allocation timelines in canary).",
        },
      ],
    },
  },
  {
    id: "se-p1-03",
    role: "software_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your team is splitting an invoicing boundary out of a monolith. Requirements are still shifting every few weeks, and three engineers have different mental models of which service owns tax calculation.",
    prompt:
      "In 2–3 sentences, describe the minimum documentation you would write right now to keep the boundary coherent without writing stale specs.",
    feedback: {
      recommended:
        "Write a concise Architecture Decision Record (ADR) naming the current owner of tax calculation, the rejected alternatives, the public interface contract, and the trigger that would warrant revisiting the decision.",
      good:
        "Lightweight ADRs capture why a boundary exists today, align the team quickly, and stay honest about uncertainty without freezing evolving implementation details.",
      bad:
        "Exhaustive design docs written during flux rot rapidly, while zero documentation turns Slack threads into tribal knowledge and causes duplicate tax logic.",
    },
  },
  {
    id: "se-p1-04",
    role: "software_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A security scanner flags a critical prototype-pollution CVE in a transitive dependency of a legacy billing export service. The service has almost no automated tests, runs only for internal finance staff behind VPN, and the patched major version introduces breaking API changes.",
    prompt:
      "Outline your assessment and remediation plan, including how you verify exploitability, contain immediate risk, and upgrade safely without breaking finance exports.",
    feedback: {
      recommended:
        "First confirm reachability (whether untrusted input ever hits the vulnerable function) and review network/auth exposure. Document any temporary compensating controls, write characterization tests around the core CSV/export outputs using anonymized fixtures, upgrade or override the dependency in staging, diff generated outputs against production, and deploy with a quick rollback plan.",
      good:
        "Balancing real-world exploitability with concrete regression safety prevents both blind panic upgrades and neglected critical vulnerabilities.",
      bad:
        "Upgrading a major dependency blindly on an untested legacy service risks silent financial export errors, while dismissing the CVE solely because it is 'behind VPN' overlooks insider or SSRF risk.",
    },
  },
  {
    id: "se-p1-05",
    role: "software_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your multi-tenant SaaS caches user permission sets in Redis for 5 minutes to keep API p95 latency under 40 ms. A customer reports that revoking an ex-employee's admin role still allowed access for nearly four minutes.",
    prompt: "Which caching strategy do you choose for permission checks?",
    options: [
      {
        id: "a",
        label:
          "Lower the TTL to 30 seconds and accept slightly higher database read volume.",
      },
      {
        id: "b",
        label:
          "Keep Redis caching for fast reads, and synchronously invalidate the user's cache key on every role/permission write with a short safety TTL.",
      },
      {
        id: "c",
        label:
          "Switch to stale-while-revalidate so responses stay fast while permissions refresh in the background.",
      },
    ],
    feedback: {
      recommended:
        "Option B: explicit invalidation on permission mutation paired with a short safety TTL closes the revocation window immediately while keeping steady-state reads fast.",
      good:
        "Security-sensitive data like authorization requires strict consistency on revocation, not just shorter timeouts.",
      bad:
        "Stale-while-revalidate deliberately serves outdated authorization grants after a revoke, which fails enterprise security expectations.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Lower TTL to 30 seconds",
          good: "Simple one-line config change that shrinks the exposure window immediately.",
          bad: "Still leaves a 30-second revocation gap and multiplies read load on the primary auth tables.",
        },
        {
          optionId: "b",
          label: "Explicit invalidation on write plus short safety TTL",
          good: "Revocations take effect immediately while Redis absorbs normal read traffic; safety TTL covers rare missed events.",
          bad: "Requires auditing every mutation path that can alter roles or group memberships.",
        },
        {
          optionId: "c",
          label: "Use stale-while-revalidate",
          good: "Keeps tail latency extremely flat under cache misses.",
          bad: "Guarantees that at least one request after revocation is still authorized using stale admin permissions.",
        },
      ],
    },
  },
  {
    id: "se-p1-06",
    role: "software_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "A junior engineer on their second sprint submits a feature PR that works on the happy path but swallows exceptions in empty catch blocks. It is Thursday afternoon and QA wants the build by Friday morning.",
    prompt:
      "Should you quietly push a commit fixing the error handling yourself and merge the PR to keep QA on schedule?",
    feedback: {
      recommended:
        "No — unless the team is in an active incident. Instead, pair briefly or leave specific guidance showing the expected error pattern so the engineer fixes it and learns before the Friday handoff.",
      good:
        "Coaching through the actual diff builds autonomy and stops the same error-swallowing pattern from showing up in the next five PRs.",
      bad:
        "Silently rewriting a junior's code teaches them nothing, erodes ownership, and creates a bottleneck where you become the team's permanent fixer.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — push the fix yourself and merge immediately",
          good: "Guarantees the repository convention is met in time for Friday QA.",
          bad: "Misses a high-leverage mentoring moment and can feel undermining if done without discussion.",
        },
        {
          optionId: "no",
          label: "No — explain the risk and guide them to update the PR",
          good: "Transfers the mental model, preserves ownership, and takes only a quick 15-minute pairing session.",
          bad: "Risks slipping the QA handoff slightly if the engineer is already overcommitted on other tasks.",
        },
      ],
    },
  },
  {
    id: "se-p1-07",
    role: "software_engineer",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "You have one day left in the sprint to improve test coverage on a payments service. You can either push unit-test coverage on pure currency-formatting helpers from 82% to 98%, or add three integration tests covering idempotent Stripe webhook retries.",
    prompt:
      "Which investment do you pick, and what concrete metric or failure mode justifies it?",
    feedback: {
      recommended:
        "Invest in the Stripe webhook integration tests. Webhook retries, duplicate delivery, and out-of-order events are where real double-billing and stuck-order incidents occur; pushing stable formatting helpers from 82% to 98% yields minimal risk reduction.",
      good:
        "Allocating testing time by failure impact and change frequency delivers far stronger confidence than chasing line-coverage vanity percentages.",
      bad:
        "Optimizing coverage numbers on low-risk pure functions leaves the highest-consequence external integration boundaries unverified.",
    },
  },
  {
    id: "se-p1-08",
    role: "software_engineer",
    theme: "prioritization",
    format: "long_text",
    context:
      "Your squad has been granted one full week of engineering-led maintenance time. Three candidates compete for it: (1) fixing three flaky CI tests that force engineers to re-run builds daily, (2) decomposing a 2,400-line OrderService class that still ships cleanly once a month, and (3) upgrading Node.js from an LTS version that reaches EOL in 6 weeks.",
    prompt:
      "Rank these three items, explain your sequencing criteria, and state what you would explicitly defer or timebox.",
    feedback: {
      recommended:
        "Prioritize (3) the Node.js EOL upgrade first because of its hard external security/support deadline, then (1) flaky CI tests to immediately recover daily developer velocity and trust in the build. Timebox or defer (2) decomposing OrderService, refactoring only the slice touched when new order features arrive.",
      good:
        "Combining hard external deadlines, daily compound developer drag, and change frequency produces a defensible, outcome-driven debt plan.",
      bad:
        "Spending a whole week refactoring a rarely changed god-class while missing an LTS EOL window or leaving broken CI signals in place delivers the lowest risk-adjusted return.",
    },
  },
  {
    id: "se-p1-09",
    role: "software_engineer",
    theme: "trade_off",
    format: "single_choice",
    context:
      "You are designing a backend API for an internal billing audit table with 18 million rows. Auditors scroll forward chronologically most of the time, but occasionally type a specific page number to resume a review.",
    prompt: "Which pagination design best balances performance and usability?",
    options: [
      {
        id: "a",
        label:
          "Use offset/limit pagination everywhere so arbitrary page jumps work natively.",
      },
      {
        id: "b",
        label:
          "Use keyset (cursor) pagination on an indexed (created_at, id) tuple, plus date/filter search instead of raw page numbers.",
      },
      {
        id: "c",
        label:
          "Cache all row IDs in Redis per session and slice them with offset indexes.",
      },
    ],
    feedback: {
      recommended:
        "Option B: keyset pagination keeps queries consistently fast across deep pages, while date/invoice filters solve the 'jump back to where I was' workflow far better than unstable page numbers.",
      good:
        "Questioning whether users need literal page numbers versus reliable bookmarkable filters avoids expensive deep OFFSET scans.",
      bad:
        "Deep OFFSET scans degrade database CPU and I/O linearly with table depth and drift whenever new audit rows arrive.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Offset/limit pagination everywhere",
          good: "Trivial to implement and maps directly to numbered UI controls.",
          bad: "OFFSET 15000000 scans and discards millions of rows, causing timeouts and duplicated/skipped entries under live writes.",
        },
        {
          optionId: "b",
          label: "Cursor pagination with date/filter jump support",
          good: "Predictable O(log N) query cost at any depth and stable ordering even as new records insert.",
          bad: "Requires agreeing with product/UX to replace numbered pager buttons with date/cursor links.",
        },
        {
          optionId: "c",
          label: "Cache all row IDs in Redis per session",
          good: "Allows fast random slicing without re-scanning the SQL table.",
          bad: "Consumes huge Redis memory per auditor session and goes stale as soon as new audit events arrive.",
        },
      ],
    },
  },
  {
    id: "se-p1-10",
    role: "software_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "During a debugging push, a teammate added user_id and request_id as labels on a core HTTP latency Prometheus histogram so they can filter slow requests per user right from Grafana dashboards.",
    prompt: "Should you keep user_id and request_id as Prometheus metric labels?",
    feedback: {
      recommended:
        "No. Metrics backends are designed for bounded, low-cardinality aggregations; high-cardinality identifiers belong in structured logs or distributed traces linked by trace_id.",
      good:
        "Separating metrics (trends/SLOs) from logs and traces (individual request investigation) keeps observability affordable and responsive during incidents.",
      bad:
        "Unbounded metric labels explode time-series cardinality, exhaust Prometheus RAM/disk, and can knock out your monitoring stack during the exact outage you need it most.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — keep them on the histogram for quick filtering",
          good: "Convenient for ad-hoc lookups in the short term.",
          bad: "Creates millions of unique time series, spiking observability cost and crashing scrapers or query engines.",
        },
        {
          optionId: "no",
          label: "No — move high-cardinality IDs to structured logs and traces",
          good: "Protects Prometheus stability while preserving full per-request debuggability via trace exemplars or log queries.",
          bad: "Requires engineers to pivot from a latency alert to a trace/log view rather than filtering inside one Prometheus graph.",
        },
      ],
    },
  },
  {
    id: "se-p1-11",
    role: "software_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "Three completed onboarding experiments left behind nested feature flags in your signup controller. None of them have been toggled in four months, and you just got assigned a new signup requirement that touches the same block.",
    prompt:
      "What steps do you take before adding the new logic so you reduce blast radius and avoid introducing dead branches?",
    feedback: {
      recommended:
        "Verify current flag states in all environments (production, staging, enterprise overrides), remove the dead branches and unused config keys in a dedicated cleanup PR with test updates, then implement the new signup requirement on top of the clean baseline.",
      good:
        "Separating stale-flag removal from new feature logic makes both diffs easy to review, test, and roll back independently.",
      bad:
        "Stacking a fourth flag on top of three dead flags compounds combinatorial testing paths and guarantees confusing bugs when someone reads the controller later.",
    },
  },
  {
    id: "se-p1-12",
    role: "software_engineer",
    theme: "problem_solving",
    format: "long_text",
    context:
      "Every Friday at peak traffic, PostgreSQL logs show deadlock errors between two background jobs: an invoice finalizer that locks invoices then updates line items, and a bulk discount job that updates line items then recalculates the parent invoice.",
    prompt:
      "Diagnose the root cause and describe your concrete fix, retry strategy, and how you will verify that deadlocks stop under concurrent load.",
    feedback: {
      recommended:
        "The deadlock is caused by inverted lock acquisition order across the two transactions. Enforce a single canonical lock ordering (always lock parent invoice rows first sorted by ascending ID, then line items sorted by ID), keep transactions short by moving non-DB work outside, add bounded jittered retry on SQLSTATE 40P01 for rare residual conflicts, and validate with a concurrency test that fires both jobs against overlapping IDs while monitoring pg_stat_database deadlocks.",
      good:
        "Eliminating lock-order cycles fixes the structural cause, while targeted retries provide resilience for edge cases without hiding bugs.",
      bad:
        "Wrapping everything in infinite retries or increasing statement timeouts amplifies database contention and causes cascading worker pile-ups during peak load.",
    },
  },
  {
    id: "se-p1-13",
    role: "software_engineer",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your team owns a fragile monolithic order-processing module that handles $40M/year in volume. Product refuses to freeze features for a 4-month rewrite, and deployments already feel risky.",
    prompt: "Which refactoring strategy gives you the safest path forward?",
    options: [
      {
        id: "a",
        label:
          "Build the new order service on a parallel branch and cut over all traffic during a weekend maintenance window.",
      },
      {
        id: "b",
        label:
          "Apply the strangler fig pattern: place a stable interface boundary in front of the module, extract one capability at a time, and shadow-compare outputs before shifting traffic.",
      },
      {
        id: "c",
        label:
          "Leave the monolith untouched and build only new features as separate microservices that write directly to the same database tables.",
      },
    ],
    feedback: {
      recommended:
        "Option B: incremental extraction with shadow traffic validates behavior against real orders while letting product keep shipping continuously.",
      good:
        "Small, reversible steps with production parity prevent catastrophic cutovers and keep business stakeholders aligned.",
      bad:
        "Big-bang rewrites accumulate moving-target drift, while microservices sharing raw database tables create a distributed monolith that is harder to change than the original code.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Parallel rewrite with weekend big-bang cutover",
          good: "Produces a clean slate in theory without carrying legacy hacks.",
          bad: "Chasing ongoing feature changes causes scope creep and extreme rollback risk on cutover day.",
        },
        {
          optionId: "b",
          label: "Strangler fig extraction with shadow comparison",
          good: "Delivers continuous progress, proves parity with live data, and limits blast radius to one slice at a time.",
          bad: "Requires temporary routing and dual-run instrumentation while migration is in progress.",
        },
        {
          optionId: "c",
          label: "New microservices sharing the monolith's database tables",
          good: "Avoids rewriting old logic immediately.",
          bad: "Couples deployments through hidden schema contracts and multiplies data-consistency bugs.",
        },
      ],
    },
  },
  {
    id: "se-p1-14",
    role: "software_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "While updating `.env.example`, you notice a real staging webhook signing secret was committed two weeks ago in a private company repository. No external fork exists, and the commit is on the main branch.",
    prompt:
      "Is deleting the line in a new PR and opening a normal merge enough to close this incident?",
    feedback: {
      recommended:
        "No. Removing the secret from HEAD leaves it intact in Git history, local clones, and CI logs. Rotate the secret immediately in the webhook provider and secret manager first, then check whether access logs show misuse.",
      good:
        "Assuming any committed secret is compromised and rotating it immediately is the only reliable containment step.",
      bad:
        "Simply deleting the line gives a false sense of security while the valid credential stays readable across Git history and developer laptops.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — delete the line from .env.example and merge",
          good: "Prevents future copy-paste accidents from the template file.",
          bad: "The live secret remains valid and recoverable via git log by anyone with repo or backup access.",
        },
        {
          optionId: "no",
          label: "No — rotate the secret immediately and audit usage",
          good: "Invalidates the exposed credential regardless of where it was cloned or cached, and closes the real risk.",
          bad: "Takes brief coordination with the staging environment owner to roll out the new key cleanly.",
        },
      ],
    },
  },
  {
    id: "se-p1-15",
    role: "software_engineer",
    theme: "decision_making",
    format: "short_text",
    context:
      "Product asks you for a firm single-date ship commitment by noon for integrating a vendor's new fulfillment API. The vendor has only shared a PDF draft and hasn't provided sandbox credentials yet.",
    prompt:
      "How do you frame your estimate so product gets useful planning information without committing to an unverified date?",
    feedback: {
      recommended:
        "Give a ranged estimate with explicit confidence and dependencies: separate a short timeboxed spike (once sandbox credentials arrive) from the implementation window, clearly list the unknowns that could move the date, and commit to sharing a firmer date after the spike validates auth, webhooks, and error payloads.",
      good:
        "Making assumptions and external blockers visible preserves trust and lets product sequence around real uncertainty.",
      bad:
        "Giving a single guessed date to appease pressure sets up a guaranteed slip and erodes engineering credibility when the draft API differs from production.",
    },
  },
  {
    id: "se-p1-16",
    role: "software_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "Two capable engineers have exchanged 28 PR comments over three days debating whether a retry wrapper should use a class or functional composition. The underlying fix resolves a customer-facing timeout bug, and tempers are starting to fray.",
    prompt:
      "How do you step in to unblock the PR, protect the working relationship, and keep similar deadlocks from dragging out in the future?",
    feedback: {
      recommended:
        "Move the conversation out of asynchronous PR comments into a 15-minute synchronous call (or huddling with the author and reviewer). Clarify objective decision criteria (correctness, repository convention, readability, testability) and separate 'must-fix for this bug' from personal style preferences. Default to the existing repo convention so the bug fix ships today, and document a quick team norm for escalating PR threads after 2–3 back-and-forth rounds.",
      good:
        "Lowering the emotional temperature, anchoring on shared criteria, and shipping the customer fix keeps velocity high without invalidating either engineer.",
      bad:
        "Letting the comment war continue wastes days on a low-impact stylistic choice and trains the team to dread code reviews.",
    },
  },
  {
    id: "se-p1-17",
    role: "software_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Your service has 150K requests/minute and a tight monthly observability budget. Engineers complain they cannot tell which downstream microservice caused a slow checkout when latency spikes.",
    prompt:
      "Where do you allocate the next slice of observability budget first?",
    options: [
      {
        id: "a",
        label:
          "Enable 100% distributed tracing across every health check and read request.",
      },
      {
        id: "b",
        label:
          "Use head-based or tail-based sampling for distributed traces (keeping 100% of errors and slow requests, plus a small baseline sample) with consistent trace_id propagation.",
      },
      {
        id: "c",
        label:
          "Turn all application logs to DEBUG level in production to capture every payload.",
      },
    ],
    feedback: {
      recommended:
        "Option B: sampled distributed tracing that prioritizes errors and high-latency checkout paths directly answers 'which downstream call was slow' without blowing up storage cost.",
      good:
        "Matching telemetry fidelity to diagnostic value gives you incident clarity at a fraction of the cost of naive 100% capture.",
      bad:
        "100% tracing of health checks or production DEBUG logging explodes ingestion bills and often leaks sensitive request payloads.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "100% distributed tracing on all traffic",
          good: "Guarantees every single request is searchable.",
          bad: "Budget gets consumed by repetitive health checks and fast 200 OK calls with almost zero debugging value.",
        },
        {
          optionId: "b",
          label: "Targeted trace sampling (errors + slow requests + baseline)",
          good: "Isolates downstream bottlenecks quickly while staying comfortably inside budget.",
          bad: "Tail-based sampling takes slightly more collector configuration than naive on/off switches.",
        },
        {
          optionId: "c",
          label: "Enable DEBUG logging in production",
          good: "Captures verbose local variable state.",
          bad: "Degrades service throughput, balloons log storage costs, increases PII leak risk, and still lacks cross-service span timing.",
        },
      ],
    },
  },
  {
    id: "se-p1-18",
    role: "software_engineer",
    theme: "prioritization",
    format: "yes_no",
    context:
      "You need to rename the `customer_ref` column to `external_customer_id` on a table queried by five running application pods during rolling deploys.",
    prompt:
      "Should you ship the column rename migration and the updated application queries together in a single deploy?",
    feedback: {
      recommended:
        "No. Use the expand-and-contract pattern across separate deploys: add the new column and dual-write, backfill existing rows, switch reads to the new column, and drop the old column only after no running version references it.",
      good:
        "Backward-compatible schema steps guarantee zero downtime during rolling updates and allow instant application rollbacks.",
      bad:
        "Renaming a column in place breaks old pods mid-rollout and turns a simple code rollback into a destructive database emergency.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — rename the column and update code in one deploy",
          good: "Finishes the rename in fewer commits when an app can tolerate full downtime.",
          bad: "Causes SQL errors on old pods during rolling deployment and makes rolling back the app impossible without reverting the DB.",
        },
        {
          optionId: "no",
          label: "No — use multi-step expand-and-contract migrations",
          good: "Keeps every deployment step backward-compatible and cleanly reversible.",
          bad: "Requires tracking a small follow-up deploy to drop the deprecated column once rollout completes.",
        },
      ],
    },
  },
  {
    id: "se-p1-19",
    role: "software_engineer",
    theme: "trade_off",
    format: "short_text",
    context:
      "To reduce load on the primary database, comment reads were moved to a read replica with ~400 ms replication lag. Users now submit a comment, get redirected back to the thread, and complain their comment vanished until they refresh.",
    prompt:
      "Describe the simplest reliable approach to guarantee read-your-own-writes without sending all traffic back to the primary.",
    feedback: {
      recommended:
        "Keep bulk reads on the replica, and route only the submitting user's immediate post-write read to the primary (e.g., via a short-lived cookie/timestamp tracking their last write position against replica lag) or optimistically return and render the newly persisted comment from the POST response.",
      good:
        "Scoping primary reads strictly to a brief post-write window preserves database scalability while fixing the user-visible inconsistency.",
      bad:
        "Sending every read back to the primary sacrifices the scaling win, while telling users to refresh erodes trust in data durability.",
    },
  },
  {
    id: "se-p1-20",
    role: "software_engineer",
    theme: "evaluation",
    format: "long_text",
    context:
      "Your browser end-to-end suite runs 95 tests, adds 25 minutes to every pull request, and fails intermittently 15% of the time—mostly on timing assertions. Developers have started hitting 're-run failed jobs' without reading the logs.",
    prompt:
      "How would you evaluate which tests to keep, move down the test pyramid, rewrite, or delete, and how will you prevent flake creep afterward?",
    feedback: {
      recommended:
        "Measure per-test flake rate and runtime first. Keep only critical user journeys (auth, checkout, core CRUD) in the blocking E2E gate; push permutation/edge-case checks down to faster API/component/unit tests; replace fixed sleeps with deterministic state/network waits; and quarantine or delete redundant low-signal tests. Enforce a flake policy with clear ownership so newly flaky tests are fixed or quarantined within a set SLA instead of silently retried.",
      good:
        "Restoring fast, trustworthy CI feedback requires both pruning low-value tests and eliminating the blind retry habit.",
      bad:
        "Increasing automatic retry counts hides real race conditions and trains engineers to ignore genuine regressions.",
    },
  },
  {
    id: "se-p1-21",
    role: "software_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "A frontend and API release passed all automated smoke tests. Forty minutes later, checkout conversion drops 8%, even though HTTP 5xx rates and CPU usage look completely normal.",
    prompt: "What is your best immediate action?",
    options: [
      {
        id: "a",
        label:
          "Wait another hour to see if the drop is just normal afternoon traffic variance.",
      },
      {
        id: "b",
        label:
          "Roll back the release (or disable its feature flag) first to stop revenue impact, then inspect client-side errors, funnel step drop-offs, and recent diffs offline.",
      },
      {
        id: "c",
        label:
          "Keep the release live and push a speculative hotfix to the payment form validation based on your first hunch.",
      },
    ],
    feedback: {
      recommended:
        "Option B: business KPIs like checkout conversion are often sharper signals than 5xx rates (e.g., silent JS errors, broken button handlers, or 200 OK empty payloads). Recover first, diagnose calmly second.",
      good:
        "Rolling back a suspicious change immediately caps revenue loss while giving the team clean evidence to find the root cause.",
      bad:
        "Ignoring a sharp conversion dip because HTTP 5xx is flat confuses infrastructure health with actual user success.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Wait an hour for more traffic data",
          good: "Prevents unnecessary rollbacks on tiny sample sizes.",
          bad: "When the drop closely follows a deploy, waiting directly multiplies lost checkout revenue.",
        },
        {
          optionId: "b",
          label: "Roll back or flag off, then investigate",
          good: "Fastest path to restoring conversion while isolating the bad change cleanly.",
          bad: "Temporarily holds back non-checkout changes bundled in the same release.",
        },
        {
          optionId: "c",
          label: "Ship a speculative hotfix on top",
          good: "Tries to preserve new features without reverting.",
          bad: "Compounds risk by mutating production blindly before confirming which step actually broke.",
        },
      ],
    },
  },
  {
    id: "se-p1-22",
    role: "software_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A teammate implements an idempotency guard for a payment retry endpoint using a JavaScript `Map` inside the Node.js process with a 5-second timeout. They argue it is good enough for launch because production only runs two replicas behind a load balancer.",
    prompt: "Would you approve this in-memory idempotency guard for production payments?",
    feedback: {
      recommended:
        "No. Client retries frequently land on a different replica, and pod restarts clear memory entirely. Use a shared durable store (e.g., a database unique constraint on idempotency_key) so retries are safe across instances and crashes.",
      good:
        "Aligning correctness guarantees with actual distributed deployment topology prevents duplicate charges from day one.",
      bad:
        "In-memory locks create a race condition across even two replicas, and fail silently during every rolling deploy.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — approve the in-memory Map for two replicas",
          good: "Avoids adding a database table or Redis key before launch.",
          bad: "Any retry routed to the second replica—or arriving after a restart or 5 seconds—can double-charge the customer.",
        },
        {
          optionId: "no",
          label: "No — back idempotency with a durable shared unique constraint",
          good: "Guarantees exactly-once handling across all replicas, autoscaling events, and restarts.",
          bad: "Adds a small schema migration and lookup/insert transaction to the payment endpoint.",
        },
      ],
    },
  },
  {
    id: "se-p1-23",
    role: "software_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "A year ago, your team forked a popular open-source PDF library to fix one pagination quirk. Now the fork is 140 commits behind upstream, missing security fixes, and only one engineer remembers what was changed.",
    prompt:
      "How do you decide whether to keep maintaining the fork or return to upstream, and what is your exit path?",
    feedback: {
      recommended:
        "Diff the fork against its base commit to isolate the exact patch. If the upstream issue is fixed or accepts a small PR/plugin hook, switch back to upstream and delete the fork; otherwise wrap the minimal patch cleanly (e.g., patch-package or a submitted PR) and track a concrete date to drop it so security updates are never blocked.",
      good:
        "Treating forks as temporary liabilities with explicit exit criteria prevents silent security drift and single-maintainer risk.",
      bad:
        "Carrying a stale private fork indefinitely turns routine security upgrades into expensive manual merges.",
    },
  },
  {
    id: "se-p1-24",
    role: "software_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "Enterprise admins requested a 'Download All Users as CSV' button. A proposed PR fetches every tenant user into memory at once, streams them directly into a CSV string with no row cap or rate limit, and returns raw user-entered fields.",
    prompt:
      "Identify the reliability and security risks in this implementation and propose the safeguards needed before shipping.",
    feedback: {
      recommended:
        "Risks include memory exhaustion/OOM on large tenants, database read spikes, DoS via repeated exports, unauthorized cross-tenant leakage if scoping is loose, and CSV formula injection (=, +, -, @ prefixes opening in Excel). Safeguards: enforce strict tenant authorization, stream rows in batches or move large exports to an async background job with expiring signed download links, add rate limiting and row/time bounds, sanitize formula-leading cells, and audit-log who exported PII.",
      good:
        "Reviewing bulk export endpoints through both availability and security lenses catches high-impact failures before real enterprise datasets hit production.",
      bad:
        "Buffering unbounded user tables into Node/app memory with raw cell values invites both outages and client-side spreadsheet exploitation.",
    },
  },
  {
    id: "se-p1-25",
    role: "software_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Halfway through a sprint, you discover that a '2-point settings toggle' requires migrating 800K legacy user preferences stored as inconsistent serialized JSON blobs into normalized columns.",
    prompt: "What is your best move right now?",
    options: [
      {
        id: "a",
        label:
          "Work late nights silently to finish the migration before sprint review so you meet the original estimate.",
      },
      {
        id: "b",
        label:
          "Surface the newly discovered scope immediately, propose either scoping the toggle to new structured preferences with lazy migration or splitting the backfill into its own tracked work item, and re-baseline expectations.",
      },
      {
        id: "c",
        label:
          "Parse the JSON blob with regex on every page load so you can avoid touching the database schema.",
      },
    ],
    feedback: {
      recommended:
        "Option B: raise scope discoveries the moment you find them so product and engineering can choose the cleanest trade-off—like lazy migration or a separate backfill task.",
      good:
        "Transparent re-estimation protects data quality, team sustainability, and stakeholder trust when hidden complexity surfaces.",
      bad:
        "Hiding scope blowups behind heroics or brittle regex hacks creates unpredictable schedules and fragile production code.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Absorb the migration silently with overtime",
          good: "Attempts to honor the initial sprint commitment.",
          bad: "Hides real data complexity, risks rushed migration bugs, and causes burnout.",
        },
        {
          optionId: "b",
          label: "Flag the scope change and propose incremental options",
          good: "Gives stakeholders an informed choice between delivery speed and full backfill cleanliness.",
          bad: "Requires an uncomfortable mid-sprint update, which is far cheaper than a missed deadline.",
        },
        {
          optionId: "c",
          label: "Regex-parse JSON on every read",
          good: "Avoids writing a migration script today.",
          bad: "Breaks on malformed legacy JSON, hurts read latency, and worsens technical debt.",
        },
      ],
    },
  },
  {
    id: "se-p1-26",
    role: "software_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "A 30-minute staging outage happened after an engineer skipped a manual cache-flush step that was missing from the deployment runbook. Leadership asks for a postmortem document by tomorrow.",
    prompt:
      "Should the engineer who skipped the step write the postmortem alone as accountability?",
    feedback: {
      recommended:
        "No. Make it a blameless, collaborative review focused on why the process relied on memory instead of automation. Pair the engineer with a teammate or incident lead to document the timeline, automate the cache flush, and update the runbook.",
      good:
        "Shared, blameless postmortems uncover systemic guardrails and keep engineers willing to report near-misses quickly.",
      bad:
        "Assigning a postmortem solo as punishment creates defensiveness, hides missing context from reviewers, and leaves the fragile manual step intact.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes — have them write it solo for accountability",
          good: "Gives the person closest to the action a chance to reflect directly.",
          bad: "Feels punitive when the root cause was an undocumented manual step, discouraging transparent incident reporting.",
        },
        {
          optionId: "no",
          label: "No — facilitate a collaborative, blameless postmortem",
          good: "Captures full timeline context, repairs the runbook gap, and turns the outage into automated protection.",
          bad: "Needs 30 minutes of a second teammate's time to review and align on action items.",
        },
      ],
    },
  },
];
