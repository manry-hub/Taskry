import type { QuizQuestion } from "@/types/quiz";

export const BACKEND_ENGINEER_PART1: QuizQuestion[] = [
  {
    id: "be-p1-01",
    role: "backend_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "After a marketing campaign doubled traffic, your PostgreSQL primary CPU spiked to 92%. EXPLAIN ANALYZE on GET /api/invoices?tenant_id=42&status=open shows a sequential scan across 18M rows with a sort on created_at DESC taking 2.4 seconds per request.",
    prompt: "Which immediate fix best resolves the database saturation with minimal production risk?",
    options: [
      {
        id: "a",
        label: "Create a composite index on (tenant_id, status, created_at DESC) using CREATE INDEX CONCURRENTLY.",
      },
      {
        id: "b",
        label: "Run a blocking CREATE INDEX inside a deployment migration right away so it finishes faster.",
      },
      {
        id: "c",
        label: "Double the primary instance vCPUs and RAM before touching any database indexes.",
      },
    ],
    feedback: {
      recommended:
        "Use CREATE INDEX CONCURRENTLY on (tenant_id, status, created_at DESC) to eliminate the sequential scan and in-memory sort without taking a write lock on the invoices table.",
      good:
        "Correctly matching equality predicates before the sort column lets PostgreSQL satisfy both filtering and ordering from a single index scan, while CONCURRENTLY protects live writes.",
      bad:
        "A blocking CREATE INDEX stalls all writes during high traffic, and vertical scaling only delays the cost curve while leaving an O(n) query in place.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "CREATE INDEX CONCURRENTLY on (tenant_id, status, created_at DESC)",
          good:
            "Avoids write locks on the 18M-row table and eliminates both the sequential scan and explicit sort step.",
          bad:
            "Takes longer to build than a blocking index and consumes extra I/O temporarily, so monitor replication lag during creation.",
        },
        {
          optionId: "b",
          label: "Blocking CREATE INDEX in a migration",
          good:
            "Builds slightly faster on an idle database because it scans the table only once.",
          bad:
            "Acquires a SHARE lock that blocks INSERT, UPDATE, and DELETE on invoices, turning a slowdown into a full outage.",
        },
        {
          optionId: "c",
          label: "Scale up primary CPU and RAM first",
          good:
            "Buys short-term headroom if the workload were truly compute-bound and already indexed.",
          bad:
            "Triggers instance failover/downtime and burns budget without fixing the missing access path, so latency returns as the table grows.",
        },
      ],
    },
  },
  {
    id: "be-p1-02",
    role: "backend_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "An enterprise customer reports that exporting 500 orders hits the 30-second gateway timeout. Application traces reveal 1 query to load the orders, followed by 500 separate SELECT queries for line items and 500 more for shipping addresses because of ORM lazy loading.",
    prompt:
      "Should you replace the lazy-loading loop with eager batch loading (or a targeted JOIN/IN query) before increasing the gateway timeout?",
    feedback: {
      recommended:
        "Yes. Eliminate the N+1 query pattern first so database round-trips drop from 1,001 to 2–3 constant queries.",
      good:
        "Fixing the underlying query multiplicity solves the root cause, lowers connection pool contention, and prevents the next 2,000-order export from timing out again.",
      bad:
        "Raising timeouts leaves a quadratic bottleneck in production, tying up HTTP workers and database connections while exposing the endpoint to trivial exhaustion.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Collapses 1,001 round-trips into a bounded handful of queries, dramatically reducing p99 latency and pool pressure.",
          bad:
            "If you carelessly JOIN multiple one-to-many relations together, you can accidentally create row multiplication unless you split into separate IN queries.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Only acceptable as a brief, last-resort stopgap while a real fix is already deploying during an active SLA breach.",
          bad:
            "Masks the N+1 bug, keeps database load proportional to payload size, and risks cascading worker starvation across unrelated endpoints.",
        },
      ],
    },
  },
  {
    id: "be-p1-03",
    role: "backend_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your public REST API serves 140 third-party integrations. Product wants to replace the flat `address` string field in GET /customers/{id} with a structured `{ street, city, postal_code, country }` object next quarter.",
    prompt:
      "In 1–2 sentences, state the versioning and deprecation strategy you would adopt so existing integrators do not break.",
    feedback: {
      recommended:
        "Introduce a new version (e.g., `/v2/customers/{id}` or date-based API version header) while keeping the existing flat `address` field on v1—or add a new `structured_address` field additively—accompanied by a deprecation notice, migration guide, and sunset timeline tracked by per-client version telemetry.",
      good:
        "Strong answers preserve backward compatibility for current consumers, give a clear opt-in path for the new schema, and tie sunsetting to observed client usage rather than an arbitrary date.",
      bad:
        "Weak answers mutate the existing field in place, force all 140 clients into a coordinated cutover, or omit telemetry and a formal sunset window.",
    },
  },
  {
    id: "be-p1-04",
    role: "backend_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "You need to rename `user_phone` to `phone_e164` and backfill normalized E.164 values on an 80M-row `accounts` table that serves 3,500 writes/sec across 12 rolling Kubernetes pods. Your platform cannot afford a maintenance window.",
    prompt:
      "Outline the expand-and-contract migration phases you would execute, including the main rollback safeguard and failure mode at each stage.",
    feedback: {
      recommended:
        "1) Expand: add nullable `phone_e164` with no heavy default lock. 2) Dual-write: deploy app code writing both columns on insert/update while still reading `user_phone`. 3) Backfill: run an idempotent, throttled batch job (keyset pagination on primary key) monitoring replication lag and dead tuples. 4) Verify & switch reads: run consistency checks, then flip reads to `phone_e164` behind a feature flag. 5) Contract: stop writing `user_phone` in a subsequent deploy, confirm zero references via query logs, then drop the column. Safeguards: keep the old column authoritative until verification passes so rollback is just a flag flip; throttle backfills if replica lag exceeds threshold.",
      good:
        "Thorough plans decouple schema deploys from code deploys, batch backfills with rate limits, verify parity before switching reads, and keep rollback trivial during every intermediate state.",
      bad:
        "Unsafe plans execute `ALTER TABLE ... RENAME COLUMN` directly, backfill in a single transaction, or drop the old column in the same release as the application code change.",
    },
  },
  {
    id: "be-p1-05",
    role: "backend_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Two concurrent POST /wallets/{id}/withdraw requests arrive within 5 milliseconds for a wallet holding $100, each attempting to withdraw $80. Under PostgreSQL's default READ COMMITTED isolation, both read balance = 100 and succeed, leaving the wallet at -$60.",
    prompt: "Which mechanism most reliably prevents the double-spend race condition in production?",
    options: [
      {
        id: "a",
        label: "Execute an atomic conditional UPDATE (WHERE id = $1 AND balance >= $2) or lock the row with SELECT ... FOR UPDATE inside the transaction.",
      },
      {
        id: "b",
        label: "Add an in-memory per-wallet Mutex inside the Node.js/Go API server before querying the database.",
      },
      {
        id: "c",
        label: "Re-read the balance in application code right before issuing the UPDATE to narrow the timing window.",
      },
    ],
    feedback: {
      recommended:
        "Enforce the invariant in the database using an atomic conditional UPDATE (plus a CHECK balance >= 0 constraint) or SELECT ... FOR UPDATE inside a single transaction.",
      good:
        "Keeping concurrency control where the state lives guarantees correctness regardless of how many API pods or background workers touch the wallet.",
      bad:
        "Process-local mutexes fail across multiple pods, and double-checking in app code still leaves a check-then-act race window.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Atomic conditional UPDATE or SELECT ... FOR UPDATE",
          good:
            "Serializes conflicting writes at the database row level and eliminates lost updates across all service replicas.",
          bad:
            "High contention on a single hot wallet row can queue transactions, so keep the transaction short and lock rows in a deterministic order.",
        },
        {
          optionId: "b",
          label: "In-memory per-wallet Mutex",
          good:
            "Simple to test inside a single-instance unit test or local prototype.",
          bad:
            "Completely bypassed as soon as two requests land on different pods behind a load balancer.",
        },
        {
          optionId: "c",
          label: "Re-read balance in application code before UPDATE",
          good:
            "Might slightly shrink the race window under very low concurrency.",
          bad:
            "Still vulnerable to TOCTOU races under READ COMMITTED; concurrent bursts will continue producing negative balances.",
        },
      ],
    },
  },
  {
    id: "be-p1-06",
    role: "backend_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "Your team is two days from launching an enterprise RBAC admin console. Security just noticed that role-permission changes update the `role_bindings` table directly with no immutable audit log recording actor, before/after state, IP, or timestamp. Sales is pressing to ship now and backfill audit logging next sprint.",
    prompt:
      "Should you hold the launch for enterprise tenants until immutable audit logging is in place for RBAC mutations?",
    feedback: {
      recommended:
        "Yes. Hold enterprise RBAC mutations until an append-only audit log captures actor, action, target, diff, and timestamp.",
      good:
        "Retrofitting compliance logs after privileged changes occur leaves an unrecoverable blind spot during SOC 2 audits or incident investigations.",
      bad:
        "Shipping privileged mutations without traceability forces manual log scraping later and exposes enterprise customers to unacceptable governance risk.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Protects forensic integrity, meets enterprise compliance expectations on day one, and sets a clear engineering bar for privileged writes.",
          bad:
            "Delays the launch slightly and requires rapid coordination with product and sales to communicate the scope cleanly.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Unblocks a short-term demo or non-regulated beta customer if RBAC changes are strictly internal and logged out-of-band.",
          bad:
            "Creates permanent audit gaps for the earliest enterprise adopters and normalizes bypassing security controls under launch pressure.",
        },
      ],
    },
  },
  {
    id: "be-p1-07",
    role: "backend_engineer",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "A burst of webhook events pushes your background job queue from 200 pending jobs to 180,000 in 10 minutes. Workers are memory-bound (450 MB each), database connections are already at 75% capacity, and upstream traffic keeps arriving at 3x normal rate.",
    prompt:
      "How would you allocate your immediate mitigation between worker scaling, queue bounds/backpressure, and consumer throttling?",
    feedback: {
      recommended:
        "Cap worker concurrency to protect the database connection pool and pod memory, apply backpressure (HTTP 429 with Retry-After or bounded queue limits / priority lanes) at ingestion, and drain non-critical jobs via a separate throttled queue so critical customer workflows stay healthy.",
      good:
        "Strong answers recognize that blindly scaling workers shifts the bottleneck onto the database and OOM-kills pods, so they protect downstream limits first.",
      bad:
        "Weak answers simply autoscale workers indefinitely without bounding database connections or isolating low-priority bursts.",
    },
  },
  {
    id: "be-p1-08",
    role: "backend_engineer",
    theme: "prioritization",
    format: "long_text",
    context:
      "Entering a one-week sprint, your backend squad has capacity for roughly two major items. Your backlog contains: (A) intermittent PostgreSQL deadlocks failing 1.8% of multi-item checkouts, (B) a p95 latency regression from 180ms to 310ms on an internal reporting endpoint, (C) migrating a healthy service from REST to gRPC, and (D) documenting legacy webhook payloads.",
    prompt:
      "Rank all four items in execution order, explain your triage criteria, and specify the first concrete debugging step for the top item.",
    feedback: {
      recommended:
        "Order: 1) A — checkout deadlocks directly lose revenue and corrupt user trust. 2) B — internal reporting regression if it shares primary DB resources or blocks ops, otherwise timebox investigation. 3) D — webhook docs reduce support load and unblock partner debugging cheaply. 4) C — REST-to-gRPC migration has no urgent reliability or customer driver. First step for A: inspect `pg_stat_database` deadlock counts and PostgreSQL deadlock logs to compare conflicting lock acquisition orders, then sort row/table locks consistently inside checkout transactions.",
      good:
        "Strong prioritization weights direct customer/revenue impact and failure severity ahead of speculative refactors, and anchors the top item in concrete diagnostic evidence.",
      bad:
        "Weak prioritization treats an internal p95 slowdown or a stylistic gRPC migration as more urgent than active checkout transaction failures.",
    },
  },
  {
    id: "be-p1-09",
    role: "backend_engineer",
    theme: "trade_off",
    format: "single_choice",
    context:
      "You are building GET /api/activity-feed for a collaboration app where users frequently scroll deep through tens of thousands of events while new rows are inserted every second.",
    prompt: "Which pagination strategy provides the best balance of performance and correctness?",
    options: [
      {
        id: "a",
        label: "Keyset (cursor) pagination ordered by (created_at DESC, id DESC) using an opaque cursor.",
      },
      {
        id: "b",
        label: "Standard OFFSET / LIMIT pagination because clients might occasionally want a page number.",
      },
      {
        id: "c",
        label: "Return the entire month of events in one compressed JSON response and paginate on the client.",
      },
    ],
    feedback: {
      recommended:
        "Use keyset (cursor) pagination on (created_at DESC, id DESC) backed by a matching index to prevent duplicate/skipped rows and keep deep-page latency constant.",
      good:
        "Composite tie-breaking with `id` handles identical timestamps cleanly and avoids PostgreSQL scanning and discarding thousands of offset rows.",
      bad:
        "OFFSET degrades linearly with page depth and drifts under concurrent inserts, while full-month payloads spike memory, GC pauses, and egress.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Keyset (cursor) pagination on (created_at DESC, id DESC)",
          good:
            "Constant O(log n) seek time regardless of depth and immune to duplicate/missing rows when new events arrive mid-scroll.",
          bad:
            "Does not natively support jumping directly to arbitrary page numbers like 'Page 47' or showing an exact total page count cheaply.",
        },
        {
          optionId: "b",
          label: "OFFSET / LIMIT pagination",
          good:
            "Easy to implement for small, static admin tables where random page jumping is genuinely required.",
          bad:
            "Deep offsets scan and discard huge row counts, and live inserts shift boundaries so users see repeated or skipped items.",
        },
        {
          optionId: "c",
          label: "Return full month and paginate client-side",
          good:
            "Eliminates follow-up requests only for tiny datasets guaranteed to stay under a few hundred kilobytes.",
          bad:
            "Breaks down for power users, inflates TTFB and database egress, and creates unnecessary serialization memory spikes.",
        },
      ],
    },
  },
  {
    id: "be-p1-10",
    role: "backend_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "A teammate proposed caching product prices in Redis using cache-aside with a 15-minute TTL and no explicit invalidation on price update. Product warns that customers must see promotional price drops within seconds, though read traffic is 90x higher than write traffic.",
    prompt:
      "Does a passive 15-minute TTL alone meet the business requirement for this pricing cache?",
    feedback: {
      recommended:
        "No. Pair cache-aside with explicit key invalidation (or short-TTL versioning) on price-update events so reads stay fast while stale prices clear within seconds.",
      good:
        "Evaluating cache design against freshness requirements prevents customer-visible price mismatches and refund disputes during flash sales.",
      bad:
        "Accepting a 15-minute staleness window violates the SLA and causes checkout discrepancies whenever a cached listing diverges from the billing source of truth.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Reduces code complexity when temporary staleness is explicitly acceptable, such as marketing copy or view counters.",
          bad:
            "Fails the product freshness guarantee here and creates angry customers seeing old prices after a promotion launches.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Drives an explicit invalidation strategy (publish/delete on commit or versioned keys) plus a fallback TTL as a safety net.",
          bad:
            "Adds minor invalidation complexity and requires handling race conditions between concurrent cache fills and writes.",
        },
      ],
    },
  },
  {
    id: "be-p1-11",
    role: "backend_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "Your /webhooks/payments endpoint currently parses incoming JSON and immediately marks invoices paid. A security review flags that anyone who discovers the URL can forge events or replay a captured valid request 30 minutes later.",
    prompt:
      "List the exact safeguards you would add before trusting any incoming webhook payload.",
    feedback: {
      recommended:
        "Verify the provider's HMAC signature over the raw request body using constant-time comparison, validate the request timestamp within a strict replay window (e.g., 5 minutes), persist the provider event ID with a UNIQUE constraint for idempotency, and only return 2xx after safely enqueueing or processing.",
      good:
        "Strong answers combine cryptographic authenticity, replay window enforcement, and durable deduplication by event ID.",
      bad:
        "Weak answers rely on URL obscurity, IP allowlists alone, or JSON field checks without raw-body signature verification.",
    },
  },
  {
    id: "be-p1-12",
    role: "backend_engineer",
    theme: "problem_solving",
    format: "long_text",
    context:
      "A downstream shipping-rate API began returning 503 errors with 8-second timeouts. Your order service uses a naive retry loop (3 immediate retries per request, no timeout cap override, no circuit breaker), so traffic tripled into the struggling dependency and exhausted your own HTTP thread pool.",
    prompt:
      "Design the resilience pattern you would implement across timeouts, retries, circuit breaking, and graceful degradation.",
    feedback: {
      recommended:
        "1) Set strict connect/read timeouts well below the caller's deadline (e.g., 1.5–2s) so threads are freed quickly. 2) Switch to capped exponential backoff with full jitter and retry only idempotent operations/transient errors, enforcing a global retry budget (e.g., max 10% extra load). 3) Add a circuit breaker per downstream dependency that trips open when error rate crosses a threshold and probes gently in half-open state. 4) Provide a fallback (cached rate estimate or queued async rate calculation) so checkout stays responsive instead of cascading into a full outage.",
      good:
        "Comprehensive answers address amplification (jitter + retry budget), fast failure (short timeouts + circuit breaker), and user-visible degradation rather than just swapping retry constants.",
      bad:
        "Incomplete answers keep fixed immediate retries, omit jitter or retry budgets, or fail to consider how the caller behaves when the breaker opens.",
    },
  },
  {
    id: "be-p1-13",
    role: "backend_engineer",
    theme: "strategic_thinking",
    format: "single_choice",
    context:
      "Your B2B SaaS platform hosts 4,000 SMB customers on a shared PostgreSQL cluster with Row-Level Security (RLS). Now three regulated healthcare prospects require strict physical data isolation, customer-managed encryption keys, and independent maintenance windows.",
    prompt: "Which multi-tenancy architecture best supports both segments sustainably?",
    options: [
      {
        id: "a",
        label: "Keep SMB tenants on the pooled RLS cluster and offer dedicated database/cluster silos via a tenant routing layer for regulated tiers.",
      },
      {
        id: "b",
        label: "Migrate all 4,000 SMB customers into 4,000 separate PostgreSQL databases immediately.",
      },
      {
        id: "c",
        label: "Stay exclusively on one shared database and try to simulate physical isolation with extra table prefixes.",
      },
    ],
    feedback: {
      recommended:
        "Adopt a hybrid model: keep cost-sensitive SMBs in the pooled RLS cluster and provision isolated database silos for regulated enterprise tenants behind a unified tenant-context router.",
      good:
        "Matching isolation tier to compliance and revenue lets you close regulated deals without imposing 4,000-database operational overhead on the whole business.",
      bad:
        "Database-per-SMB multiplies migration, pooling, and monitoring costs drastically, while table prefixes fail both security audits and independent maintenance requirements.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Hybrid: pooled RLS for SMBs + dedicated silos for regulated tenants",
          good:
            "Satisfies strict compliance, encryption, and maintenance isolation where paid for, while keeping SMB unit economics efficient.",
          bad:
            "Requires disciplined schema-migration automation and connection-routing tests across both deployment modes.",
        },
        {
          optionId: "b",
          label: "Separate database for every SMB tenant",
          good:
            "Gives uniform physical isolation across every customer regardless of tier.",
          bad:
            "Explodes operational toil, connection pool fragmentation, backup orchestration, and cloud spend for low-ACV customers.",
        },
        {
          optionId: "c",
          label: "Single shared database with table prefixes",
          good:
            "Avoids changing existing connection routing code.",
          bad:
            "Fails enterprise regulatory requirements for physical isolation and CMKs, and turns schema migrations into a brittle nightmare.",
        },
      ],
    },
  },
  {
    id: "be-p1-14",
    role: "backend_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A new internal admin API accepts stateless JWT access tokens with a 24-hour expiry and no revocation mechanism. When an employee is terminated or a token leaks, there is no way to invalidate the token until the full 24 hours pass.",
    prompt:
      "Is it acceptable to ship this admin API to production with 24-hour unrevocable JWTs?",
    feedback: {
      recommended:
        "No. Shorten access token TTLs (e.g., 5–15 minutes) with revocable refresh tokens or server-side session checks/denylist before exposing privileged admin endpoints.",
      good:
        "For high-privilege admin APIs, immediate revocation on offboarding or compromise outweighs the negligible cost of a fast session/denylist lookup.",
      bad:
        "A 24-hour unrevocable admin credential creates an unacceptable blast radius during account takeover or emergency employee offboarding.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Avoids a Redis or database lookup per request on ultra-high-QPS public read paths where risk is minimal.",
          bad:
            "Leaves compromised or terminated admin credentials valid for an entire day with no emergency kill switch.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Bounds exposure via short TTLs and enables instant revocation on role change, logout, or incident response.",
          bad:
            "Requires storing session/refresh state and ensuring the revocation store fails closed safely on admin routes.",
        },
      ],
    },
  },
  {
    id: "be-p1-15",
    role: "backend_engineer",
    theme: "decision_making",
    format: "short_text",
    context:
      "Mobile and partner clients call POST /api/payouts over flaky networks. When a response drops after your server already instructed the payment rail to transfer funds, clients retry the POST and risk issuing duplicate payouts.",
    prompt:
      "Describe the idempotency key contract you would enforce (scoping, storage, concurrent duplicate handling, and payload mismatch behavior).",
    feedback: {
      recommended:
        "Require a client-generated `Idempotency-Key` header scoped by `(tenant_id, endpoint, key)` with a UNIQUE database constraint. Store a request body hash, processing state, and final response. Concurrent in-flight duplicates return 409 Conflict (or wait/poll), completed matches replay the stored response verbatim, and reusing the same key with a different request hash returns 422 Unprocessable Entity.",
      good:
        "Strong designs cover tenant scoping, atomic uniqueness before side effects, conflict handling for in-flight retries, and payload-hash verification.",
      bad:
        "Weak designs store keys only in volatile memory, omit tenant scoping, or silently accept a different payout amount under the same key.",
    },
  },
  {
    id: "be-p1-16",
    role: "backend_engineer",
    theme: "leadership",
    format: "long_text",
    context:
      "Last weekend an abusive scraper saturated your public search API and triggered a 25-minute incident affecting paying customers. Engineering agrees you need rate limiting, but mobile, partnerships, and infra disagree on limits, error codes, and whether to enforce at the edge or inside each service.",
    prompt:
      "Explain how you would lead the cross-team rollout to align stakeholders, protect legitimate traffic, and avoid accidental self-inflicted outages.",
    feedback: {
      recommended:
        "Start by publishing real traffic percentiles by route, IP, and API key so debates anchor on data instead of guesswork. Propose a layered approach: coarse IP/WAF limits at the edge for abusive floods, plus per-tenant/API-key token-bucket limits inside the API gateway using standard `429 Too Many Requests` with `Retry-After` and `RateLimit-*` headers. Roll out in shadow/observe-only mode first to catch shared-NAT corporate users and legitimate partner bursts, grant allowlisted headroom where justified, document backoff expectations with partners, then switch to gradual enforcement with dashboard alerts and a fast kill-switch.",
      good:
        "Effective leadership separates technical layers clearly, uses shadow mode to prevent blocking real customers, and brings partner/mobile teams along with clear headers and rollback controls.",
      bad:
        "Poor leadership picks arbitrary global IP caps in a vacuum and flips hard blocking on directly in production without monitoring.",
    },
  },
  {
    id: "be-p1-17",
    role: "backend_engineer",
    theme: "resource_allocation",
    format: "single_choice",
    context:
      "Your OLTP primary database handles 4,200 simple writes/sec comfortably, except every Monday morning when finance runs heavy multi-table revenue aggregations that push CPU to 95% and stall checkout requests.",
    prompt: "Where is the most cost-effective place to invest first?",
    options: [
      {
        id: "a",
        label: "Route the finance reporting queries to a dedicated read replica (with replica-lag visibility and query timeout guards).",
      },
      {
        id: "b",
        label: "Triple the size of the primary database instance for the entire week just to survive Monday morning.",
      },
      {
        id: "c",
        label: "Rewrite the entire checkout API in Rust to save a few milliseconds of serialization CPU.",
      },
    ],
    feedback: {
      recommended:
        "Offload heavy analytical reads to a dedicated read replica so Monday reporting cannot starve OLTP checkout transactions on the primary.",
      good:
        "Separating read-heavy reporting from transactional writes isolates noisy-neighbor CPU/memory spikes at a fraction of the cost of overprovisioning the primary.",
      bad:
        "Overprovisioning the primary pays 24/7 for a brief weekly spike, and rewriting checkout ignores the actual bottleneck sitting in the database.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Route heavy reporting to a read replica",
          good:
            "Protects OLTP checkout latency immediately, enables tuned reporting timeouts/indexes, and scales read capacity independently.",
          bad:
            "Queries see slight asynchronous replication lag and long-running replica queries can trigger vacuum conflicts if not tuned properly.",
        },
        {
          optionId: "b",
          label: "Triple primary size 24/7",
          good:
            "Temporarily absorbs extra CPU without changing application datasource routing.",
          bad:
            "Wastes budget all week and still leaves a single runaway report able to contend with primary buffer cache and I/O.",
        },
        {
          optionId: "c",
          label: "Rewrite checkout API in Rust",
          good:
            "Might slightly reduce app-pod memory footprint in unrelated workloads.",
          bad:
            "Completely misdiagnoses the bottleneck; the slowdown is database contention caused by analytics queries, not API serialization.",
        },
      ],
    },
  },
  {
    id: "be-p1-18",
    role: "backend_engineer",
    theme: "prioritization",
    format: "yes_no",
    context:
      "Your Kubernetes cluster auto-scales from 8 to 40 backend pods during traffic peaks, and each pod opens a pool of 20 direct PostgreSQL connections. During the last peak, PostgreSQL hit `max_connections` (500) and rejected new logins. The team is debating whether to deploy PgBouncer transaction pooling before adding another microservice.",
    prompt:
      "Should introducing connection pooling (e.g., PgBouncer) take priority over deploying the new microservice?",
    feedback: {
      recommended:
        "Yes. Stabilize connection management with PgBouncer (and audit per-pod pool sizes) before adding another service that multiplies open database connections.",
      good:
        "Solving connection exhaustion first prevents every future horizontal scale-up event from turning into a database outage.",
      bad:
        "Launching a new service on top of an already saturated `max_connections` ceiling almost guarantees cascading `too many clients` failures at the next peak.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Multiplexes thousands of idle app connections onto a small set of active server connections, stabilizing memory and context-switching overhead.",
          bad:
            "Transaction pooling breaks session-level features (temp tables, session advisory locks, some prepared statements) unless explicitly audited.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Only justifiable if the new microservice uses a completely separate datastore and shares zero connection quota with this cluster.",
          bad:
            "Accelerates hitting `max_connections` during traffic spikes and increases outage blast radius.",
        },
      ],
    },
  },
  {
    id: "be-p1-19",
    role: "backend_engineer",
    theme: "trade_off",
    format: "short_text",
    context:
      "When a user creates an order, your service writes the order row to PostgreSQL and then calls `kafkaProducer.send('order.created')`. Occasionally the database commits successfully but the pod crashes before Kafka acknowledges, leaving billing and fulfillment out of sync.",
    prompt:
      "Explain why dual-writing fails and what pattern you would trade slight latency/complexity for to guarantee atomic publication.",
    feedback: {
      recommended:
        "Dual-writes fail because PostgreSQL and Kafka cannot share a single atomic commit, creating silent partial failures. Replace it with the transactional outbox pattern: write the order and an `outbox_events` row in the same database transaction, then publish asynchronously via a polling relay or CDC (e.g., Debezium) with idempotent consumers to handle at-least-once delivery.",
      good:
        "Strong answers pinpoint the missing cross-system atomicity, name the transactional outbox (or CDC), and mention consumer idempotency.",
      bad:
        "Weak answers suggest wrapping `kafkaProducer.send()` in a try/catch with a log line or relying on naive distributed 2PC between Postgres and Kafka.",
    },
  },
  {
    id: "be-p1-20",
    role: "backend_engineer",
    theme: "evaluation",
    format: "long_text",
    context:
      "Twenty minutes after deploying v4.12 of the catalog service, your dashboard shows error rate unchanged at 0.08% (SLO < 0.5%), p50 latency unchanged at 42ms, but p99 latency jumped from 240ms to 1,450ms (SLO < 600ms). CPU is flat, while Go garbage-collection pause time and allocation rate doubled.",
    prompt:
      "Evaluate whether you should roll back immediately or investigate in place, detailing the exact signals that support your decision and how you would isolate the regression after stabilizing.",
    feedback: {
      recommended:
        "Roll back immediately: p99 is more than 2.4x over the SLO (600ms), meaning the busiest power users and chained downstream callers are experiencing timeouts right now even though p50 and error rate look calm. Capture a heap/alloc pprof profile (and goroutine dump) right before rolling back so evidence is preserved. Once v4.11 restores p99 under 600ms, diff v4.11 vs v4.12 focusing on hot-path allocations, JSON/ORM changes, or unbounded slices, reproduce with a benchmark/load test, and verify GC metrics before re-deploying.",
      good:
        "Solid evaluations respect SLO breaches over reassuring averages, capture transient diagnostic snapshots before discarding bad pods, and separate incident mitigation from root-cause debugging.",
      bad:
        "Poor evaluations dismiss a 6x p99 regression just because p50 and error rates are green, or roll back without saving any runtime profile to debug later.",
    },
  },
  {
    id: "be-p1-21",
    role: "backend_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "Your `users` table uses soft deletes (`deleted_at TIMESTAMPTZ NULL`) and a global `UNIQUE (email)` constraint. A former customer tries to sign up again with the same email and receives an unhandled 500 error.",
    prompt: "Which schema fix cleanly supports re-registration while preserving historical soft-deleted rows?",
    options: [
      {
        id: "a",
        label: "Replace the global UNIQUE constraint with a partial unique index: CREATE UNIQUE INDEX idx_users_active_email ON users (lower(email)) WHERE deleted_at IS NULL.",
      },
      {
        id: "b",
        label: "Drop the UNIQUE constraint completely and check for duplicate emails only inside the signup handler.",
      },
      {
        id: "c",
        label: "Hard-delete the old user row and cascade-delete all their historical invoices and audit logs.",
      },
    ],
    feedback: {
      recommended:
        "Use a partial unique index on `lower(email) WHERE deleted_at IS NULL` so active accounts remain strictly unique and case-insensitive while deleted records remain intact.",
      good:
        "Partial unique indexes let the database enforce the exact domain invariant without sacrificing historical auditability or inviting race conditions.",
      bad:
        "App-only uniqueness checks break under concurrent signups, and cascading hard deletes destroy legally required billing and audit history.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Partial unique index WHERE deleted_at IS NULL",
          good:
            "Enforces race-free, case-insensitive uniqueness for active users while preserving soft-deleted records for auditing and compliance.",
          bad:
            "Requires updating ORM queries or upsert `ON CONFLICT` clauses to reference the partial index predicate explicitly.",
        },
        {
          optionId: "b",
          label: "Drop UNIQUE constraint and check in app code",
          good:
            "Quickly removes the database error in a trivial prototype.",
          bad:
            "Introduces a classic TOCTOU race allowing two active accounts to share the exact same email under concurrent requests.",
        },
        {
          optionId: "c",
          label: "Hard-delete user and cascade invoices/audit logs",
          good:
            "Frees the email string immediately without altering index definitions.",
          bad:
            "Destroys financial ledger records and audit trails, violating retention and compliance policies.",
        },
      ],
    },
  },
  {
    id: "be-p1-22",
    role: "backend_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "Your monthly invoice-generation cron uses Redis `SET key token NX PX 30000` as a distributed lock so only one worker runs at a time. Last week a worker experienced a 40-second GC/network stall, its lease expired, a second worker acquired the lock, and both workers concurrently charged the same accounts.",
    prompt:
      "Is simply increasing the Redis lock TTL from 30 seconds to 5 minutes enough to guarantee mutual exclusion against duplicate billing?",
    feedback: {
      recommended:
        "No. Distributed lock leases can always expire during stalls; pair idempotent billing keys/unique constraints in the database with a monotonic fencing token checked on write.",
      good:
        "Treating distributed locks as an efficiency hint—not a correctness guarantee—ensures duplicate billing stays impossible even after arbitrary pauses or failovers.",
      bad:
        "Longer TTLs merely lower the probability of overlap while increasing recovery time after a genuine worker crash.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Reduces how often a moderately slow run outlives its lease.",
          bad:
            "Fails under real network partitions, long stalls, or Redis failovers, and forces the next worker to wait 5 minutes after a crash.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Directs correctness into the database via unique `(account_id, billing_period)` constraints and/or fencing tokens.",
          bad:
            "Requires designing idempotent job writes rather than assuming the lock can never be violated.",
        },
      ],
    },
  },
  {
    id: "be-p1-23",
    role: "backend_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your nightly billing cron loops sequentially over 250,000 customer accounts in a single container. It now takes 4.5 hours, and when account #180,000 throws an unexpected exception the entire script aborts and must be re-run carefully from memory.",
    prompt:
      "How would you redesign this batch job so it scales horizontally, isolates failures, and recovers cleanly?",
    feedback: {
      recommended:
        "Split the cron into a lightweight producer that enqueues one idempotent message per `(account_id, billing_period)` onto a durable queue, processed concurrently by stateless workers with per-account retries, a dead-letter queue for poison records, and progress tracking/uniqueness constraints in the database so reruns never double-bill.",
      good:
        "Strong answers decouple fan-out scheduling from per-entity execution, isolate poison pills via DLQ, and make individual items idempotent and resumable.",
      bad:
        "Weak answers just wrap the single loop in a try/catch and increase the cron container's CPU/memory.",
    },
  },
  {
    id: "be-p1-24",
    role: "backend_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "During a dependency audit, you discover that a production PostgreSQL password was accidentally committed to an internal repository and cloned by several contractors' laptops. The database serves live traffic 24/7.",
    prompt:
      "Describe the zero-downtime secret rotation procedure you would run, plus the preventive controls to ensure it cannot recur.",
    feedback: {
      recommended:
        "1) Contain & audit: treat the credential as compromised immediately; check database connection logs and audit trails for anomalous queries or exports. 2) Dual-credential rotation: create a new DB role/password (or secondary credential in your secrets manager), deploy app pods using the new credential via rolling restart, verify zero active connections remain on the old role via `pg_stat_activity`, then revoke/drop the compromised credential. 3) Purge history if policy requires, noting that rotation—not git rewrite—is what neutralizes the leak. 4) Prevent recurrence: migrate to short-lived dynamic DB credentials (e.g., Vault/IAM DB auth), add secret-scanning pre-commit and CI hooks, and enforce least-privilege roles per service.",
      good:
        "Strong plans avoid breaking live traffic via dual credentials, verify old-role drain in `pg_stat_activity`, and emphasize rotating immediately before worrying about git history.",
      bad:
        "Risky plans change the existing password in place (causing an instant outage), only remove the line from HEAD, or skip checking logs for unauthorized access.",
    },
  },
  {
    id: "be-p1-25",
    role: "backend_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Enterprise customers upload 200,000-row CSV files of inventory SKUs. Your current endpoint loops row-by-row calling `orm.sku.upsert(...)` inside one HTTP request, taking 9 minutes and routinely hitting proxy timeouts.",
    prompt: "Which ingestion architecture best handles large uploads reliably and quickly?",
    options: [
      {
        id: "a",
        label: "Stream the CSV to object storage, return 202 Accepted with a job ID, and let a background worker stream-parse into PostgreSQL via batched COPY/multi-row upsert while tracking row-level errors.",
      },
      {
        id: "b",
        label: "Keep the synchronous HTTP handler and wrap all 200,000 ORM upserts inside one giant transaction.",
      },
      {
        id: "c",
        label: "Ask the frontend to send 200,000 individual POST /skus requests in parallel.",
      },
    ],
    feedback: {
      recommended:
        "Accept the upload asynchronously (202 Accepted) via object storage and ingest in bounded batches or PostgreSQL COPY inside a background worker with progress and per-row error reporting.",
      good:
        "Decoupling upload from parsing eliminates HTTP timeouts, bounds memory through streaming, and achieves orders-of-magnitude faster bulk throughput.",
      bad:
        "Giant synchronous transactions hold locks and balloon WAL/undo bloat, while 200,000 parallel HTTP requests self-DDoS the API gateway.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Async 202 + object storage + batched COPY worker",
          good:
            "Scales to huge files with constant memory, survives transient worker restarts, and returns actionable partial-failure summaries.",
          bad:
            "Requires a status endpoint/notification flow in the UI so users can track completion and download rejected rows.",
        },
        {
          optionId: "b",
          label: "One giant synchronous transaction of 200k ORM upserts",
          good:
            "Provides all-or-nothing rollback semantics on small files under a few hundred rows.",
          bad:
            "Hits proxy timeouts, consumes massive app memory and lock duration, and fails completely on a single malformed row.",
        },
        {
          optionId: "c",
          label: "200k parallel frontend POST requests",
          good:
            "Reuses the single-row creation endpoint without writing a bulk parser.",
          bad:
            "Triggers browser connection limits, rate-limit bans, and severe backend load spikes while making error aggregation painful.",
        },
      ],
    },
  },
  {
    id: "be-p1-26",
    role: "backend_engineer",
    theme: "leadership",
    format: "yes_no",
    context:
      "Across your 9 backend microservices, every team invented its own error JSON format—some return `{ error: \"...\" }`, others `{ message, code }`, and a few return HTTP 200 with `{ success: false }`. Frontend and partner teams waste hours every sprint parsing inconsistent failures.",
    prompt:
      "As a senior backend engineer, should you champion standardizing on a single HTTP error contract (such as RFC 9457 Problem Details) for all new endpoints and incremental migrations?",
    feedback: {
      recommended:
        "Yes. Standardize on a shared contract like RFC 9457 Problem Details via a lightweight shared library/middleware, applying it to all new endpoints and migrating legacy ones incrementally without breaking existing clients.",
      good:
        "Consistent HTTP status codes plus machine-readable error types dramatically cut client boilerplate, improve observability grouping, and speed up partner onboarding.",
      bad:
        "Letting every service invent ad-hoc error payloads—especially HTTP 200 error wrappers—breaks standard HTTP tooling, retries, and alerting.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Unifies client error handling, enables accurate gateway status alerting, and ships cheaply via shared middleware and templates.",
          bad:
            "Needs an explicit migration policy so teams don't break existing consumers expecting legacy error keys on v1 endpoints.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Avoids short-term coordination meetings when services are truly throwaway experiments with no external callers.",
          bad:
            "Compounds developer friction across every frontend and partner integration as the service count grows.",
        },
      ],
    },
  },
];
