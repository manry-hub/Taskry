import type { QuizQuestion } from "@/types/quiz";

export const BACKEND_ENGINEER_MFG: QuizQuestion[] = [
  {
    id: "be-mfg-01",
    role: "backend_engineer",
    theme: "situational",
    format: "single_choice",
    context:
      "At 06:00 AM shift start, 420 PLC gateways across three stamping lines resume streaming cycle-time and vibration telemetry over MQTT. Your Go/Node ingestion service writes one INSERT per message directly to PostgreSQL, exhausting the 100-connection pool and pushing consumer lag past 180,000 messages.",
    prompt:
      "Which immediate architectural change best stabilizes ingestion without dropping cycle-count records?",
    options: [
      {
        id: "a",
        label:
          "Buffer incoming MQTT messages in-memory or in Kafka/NATS and flush them in micro-batches (e.g., 500 rows or 200 ms) using COPY or multi-row INSERTs.",
      },
      {
        id: "b",
        label:
          "Raise PostgreSQL max_connections from 100 to 1,000 so every MQTT worker gets its own dedicated connection.",
      },
      {
        id: "c",
        label:
          "Switch the MQTT broker to QoS 0 and drop messages whenever the database write takes longer than 50 ms.",
      },
    ],
    feedback: {
      recommended:
        "Batch telemetry writes via a bounded buffer (or durable stream) using multi-row INSERT/COPY so per-row transaction and WAL commit overhead collapse by orders of magnitude.",
      good:
        "Micro-batching directly addresses the write amplification bottleneck while preserving QoS durability and keeping database connection concurrency bounded.",
      bad:
        "Spawning 1,000 active PostgreSQL backends increases lock contention and memory thrashing, while QoS 0 silently corrupts production counts and OEE denominators.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Micro-batch writes with COPY or multi-row INSERT",
          good:
            "Amortizes round-trips, parser overhead, and fsync costs across hundreds of telemetry points while keeping pool size predictable.",
          bad:
            "An unbounded in-memory buffer risks losing un-flushed rows on pod crash unless backed by a durable queue or broker ack after commit.",
        },
        {
          optionId: "b",
          label: "Raise max_connections to 1,000",
          good:
            "Only delays connection-refused errors momentarily during minor traffic spikes.",
          bad:
            "Causes severe CPU context switching, shared-buffer contention, and higher OOM risk on the primary database without reducing total write ops.",
        },
        {
          optionId: "c",
          label: "Downgrade to QoS 0 and shed messages",
          good:
            "Immediately lowers ingestion backlog if the data were purely non-critical visual sparklines.",
          bad:
            "Silently loses cycle counts and fault markers, breaking shift-end production reconciliation and OEE accuracy.",
        },
      ],
    },
  },
  {
    id: "be-mfg-02",
    role: "backend_engineer",
    theme: "problem_solving",
    format: "yes_no",
    context:
      "A worn optical limit switch on Packaging Line 4 bounces rapidly during jam clears, emitting 14 alternating STOPPED/RUNNING PLC events within 1.8 seconds. Because your backend inserts every state transition directly into downtime_events, Mean Time Between Failures (MTBF) and stop-count KPIs are inflated by 6x.",
    prompt:
      "Should you deduplicate and debounce state transitions using a deterministic event key plus a configurable minimum hold window—while still preserving raw PLC signals in an append-only telemetry table?",
    feedback: {
      recommended:
        "Yes. Separate raw signal capture from derived downtime state machines so operators get accurate MTBF metrics without losing electrical fault evidence.",
      good:
        "Debouncing at the derived-event layer suppresses mechanical chatter from distorting KPIs, while retaining raw edges preserves diagnostics for maintenance engineers who need to spot a failing switch.",
      bad:
        "Dropping raw chatter at the gateway hides the exact maintenance symptom causing the line flakiness, whereas leaving raw bounces in downtime_events destroys management trust in MES dashboards.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Produces clean, replayable downtime intervals with tunable debounce thresholds per asset class and retains full audit fidelity in the raw log.",
          bad:
            "Introduces slight state-confirmation latency (equal to the hold window) before a stop alert fires on the shop-floor display.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Keeps the ingestion pipeline simpler with zero stateful windowing logic when sensors are already hardware-filtered.",
          bad:
            "Leaves phantom micro-stops polluting MTBF, pareto charts, and shift handoff reports whenever a physical switch wears down.",
        },
      ],
    },
  },
  {
    id: "be-mfg-03",
    role: "backend_engineer",
    theme: "strategic_thinking",
    format: "short_text",
    context:
      "Your company manufactures automotive brake calipers where a supplier recall can require identifying every finished SKU built from a defective steel casting lot—and every customer shipment containing those SKUs—in under 15 minutes. Today, parent-child lot links are buried inside free-text JSON notes on work orders.",
    prompt:
      "Name the core data structure or table design pattern you would introduce to support fast bidirectional (forward and backward) serial/lot genealogy queries.",
    feedback: {
      recommended:
        "Model genealogy as a normalized directed acyclic graph (DAG) edge table—e.g., `genealogy_edges(parent_lot_id, child_lot_id, operation_id, work_order_id, quantity_used, recorded_at)`—with composite indexes on both `(parent_lot_id, child_lot_id)` and `(child_lot_id, parent_lot_id)` for recursive CTE traversal.",
      good:
        "Strong answers explicitly index both traversal directions, capture split/merge quantities and the originating work order, and avoid burying traceability relationships inside unindexed JSON blobs.",
      bad:
        "Weak answers rely on full-table text search, store only a single `parent_lot_id` column (which breaks when multiple component lots merge into one assembly), or omit reverse indexes needed for supplier recalls.",
    },
  },
  {
    id: "be-mfg-04",
    role: "backend_engineer",
    theme: "risk_assessment",
    format: "long_text",
    context:
      "A medical-device customer is preparing for an ISO 13485 and FDA 21 CFR Part 11 audit. Your MES backend currently stores torque measurements, pass/fail inspections, and QA sign-offs in standard mutable PostgreSQL tables with an `updated_at` timestamp and no history table or cryptographic verification.",
    prompt:
      "Outline the key backend controls and schema changes required to turn quality inspection records into a tamper-evident, immutable audit trail that passes regulatory scrutiny.",
    feedback: {
      recommended:
        "Make inspection and sign-off records append-only (revoke UPDATE/DELETE grants from the application role), model corrections as new superseding records referencing `supersedes_id` with a mandatory `reason_code`, capture actor identity plus server-trusted UTC timestamps, enforce electronic signature re-authentication hashes, and chain or periodically anchor SHA-256 record digests to immutable object storage (WORM).",
      good:
        "Thorough responses combine database-level privilege enforcement, explicit correction workflows rather than in-place edits, server-authoritative timestamps, actor attribution, and external tamper-evidence (hash chaining or WORM exports).",
      bad:
        "Weak responses rely solely on soft deletes (`is_deleted = true`), trust client-supplied timestamps or usernames, or assume application-layer validation alone satisfies auditors when DB admins can silently alter rows.",
    },
  },
  {
    id: "be-mfg-05",
    role: "backend_engineer",
    theme: "decision_making",
    format: "single_choice",
    context:
      "Your ERP (SAP) pushes work-order releases and quantity revisions to the MES over an integration webhook. During network retries, MES sometimes receives the same release twice or receives revision 3 before revision 2, occasionally duplicating shop-floor build jobs or reverting a work order back to an older quantity.",
    prompt:
      "Which ingestion contract best guarantees idempotent, monotonic ERP-to-MES work-order synchronization?",
    options: [
      {
        id: "a",
        label:
          "Key every command with a UNIQUE `(erp_work_order_id, revision_seq)` idempotency constraint, enforce monotonic `WHERE excluded.revision_seq > target.revision_seq` on upsert, and return 200 OK for already-applied duplicates.",
      },
      {
        id: "b",
        label:
          "Check `SELECT count(*) FROM work_orders WHERE erp_id = $1` before inserting, without any database uniqueness constraint, to keep the schema flexible.",
      },
      {
        id: "c",
        label:
          "Overwrite the work order blindly with the latest webhook payload received by the MES wall clock.",
      },
    ],
    feedback: {
      recommended:
        "Enforce a database-level uniqueness constraint on `(erp_work_order_id, revision_seq)` and apply updates conditionally only when the incoming source sequence exceeds the stored revision.",
      good:
        "Combining database-enforced idempotency with monotonic source versioning makes retries harmless and prevents stale out-of-order deliveries from overwriting newer quantities.",
      bad:
        "Check-then-insert suffers from TOCTOU race conditions under concurrent retries, and blind wall-clock overwrites corrupt active shop-floor targets whenever a delayed revision arrives late.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "UNIQUE key + monotonic revision_seq conditional upsert",
          good:
            "Atomically prevents duplicate jobs and stale regressions even when multiple webhook pods process retries concurrently.",
          bad:
            "Requires ERP to emit a strictly increasing revision number or timestamp; if gaps matter, you also need a reconciliation check for missed revisions.",
        },
        {
          optionId: "b",
          label: "SELECT-then-INSERT without UNIQUE constraint",
          good:
            "Easy to write in application code when testing single-threaded happy paths.",
          bad:
            "Two simultaneous retries both pass the SELECT check and insert duplicate work orders onto the production schedule.",
        },
        {
          optionId: "c",
          label: "Last-arrival-wins by MES wall clock",
          good:
            "Avoids coordination with ERP version fields.",
          bad:
            "Allows a delayed revision 2 to clobber revision 3, instructing operators to build the wrong batch size.",
        },
      ],
    },
  },
  {
    id: "be-mfg-06",
    role: "backend_engineer",
    theme: "leadership",
    format: "short_text",
    context:
      "During a line retrofit, controls/OT engineers changed the PLC MQTT payload for CNC spindle temperature from degrees Celsius integers to tenths-of-a-degree floats and renamed a tag key without notifying the backend team. Alert thresholds stopped firing for six hours before a machinist noticed.",
    prompt:
      "State the concrete cross-team engineering process and technical safeguard you would introduce to prevent silent OT-to-backend schema drift.",
    feedback: {
      recommended:
        "Establish a versioned payload contract (e.g., JSON Schema or Protobuf with explicit `schema_version` and unit suffixes like `spindle_temp_c`) stored in a shared registry, enforce broker/ingestion schema validation that routes unknown payloads to a dead-letter alert instead of silently dropping them, and require a pre-retrofit staging replay test signed off by both OT and backend owners.",
      good:
        "Effective answers pair explicit technical validation (versioned schemas, unit-bearing field names, DLQ alerting) with a lightweight human change gate between OT maintenance windows and backend deployments.",
      bad:
        "Weak answers simply tell OT engineers to 'send a Slack message next time' or blame the controls vendor without adding automated schema validation or dead-letter monitoring.",
    },
  },
  {
    id: "be-mfg-07",
    role: "backend_engineer",
    theme: "resource_allocation",
    format: "yes_no",
    context:
      "At the end of every 8-hour shift, your analytics worker runs heavy 90-day OEE rollup queries against the same PostgreSQL primary and connection pool used by real-time barcode scan stations and PLC telemetry writers. Operators report 4-second delays on scan confirmation right at shift change.",
    prompt:
      "Should you allocate a dedicated read replica (and separate worker connection pool) for shift-end OEE aggregation rather than scaling up the primary database for a workload that only spikes three times a day?",
    feedback: {
      recommended:
        "Yes. Isolate analytical read pressure onto a read replica with its own connection pool and statement timeout so shop-floor scan latency stays sub-100 ms regardless of reporting load.",
      good:
        "Read isolation matches the workload profile: OLTP scan stations stay deterministic and low-latency, while expensive historical scans consume replica I/O without starving primary WAL writes or locks.",
      bad:
        "Over-provisioning the primary wastes cloud spend 95% of the day and still allows a runaway historical query to monopolize CPU, cache pages, and connection slots during shift handover.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Protects critical write/scan SLAs, keeps primary buffer cache hot for active work orders, and lets you scale analytics independently.",
          bad:
            "Adds modest replica lag (usually milliseconds to a couple of seconds) and requires tuning `max_standby_streaming_delay` so long queries aren't canceled mid-run.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Avoids replication lag considerations and keeps infrastructure topology down to a single instance for very small plants.",
          bad:
            "Leaves operator barcode scans vulnerable to buffer-cache eviction and connection pool exhaustion every shift boundary.",
        },
      ],
    },
  },
  {
    id: "be-mfg-08",
    role: "backend_engineer",
    theme: "prioritization",
    format: "single_choice",
    context:
      "Three alerts fire simultaneously at 14:10 during peak production: (1) The ERP-to-MES work-order completion sync queue has a 25-minute lag, (2) The executive TV OEE dashboard is showing data from 12 minutes ago, and (3) Plant 2's PLC cycle-count ingestion edge buffer is at 94% disk capacity and will begin overwriting oldest un-sent production packets in 18 minutes.",
    prompt:
      "Which issue should your backend on-call team mitigate first?",
    options: [
      {
        id: "a",
        label:
          "Mitigate Plant 2's edge buffer saturation first to prevent irreversible loss of raw cycle-count data.",
      },
      {
        id: "b",
        label:
          "Fix the executive TV OEE dashboard first because leadership is actively watching it.",
      },
      {
        id: "c",
        label:
          "Manually push the ERP-to-MES completion queue first because finance reconciliation runs tonight.",
      },
    ],
    feedback: {
      recommended:
        "Prioritize the imminent data-loss cliff (Plant 2 edge buffer at 94%). Stale dashboards and delayed ERP syncs are recoverable once raw data is preserved; overwritten ring-buffer records are gone forever.",
      good:
        "Triaging by irreversibility and time-to-impact puts permanent telemetry loss ahead of recoverable lag and display freshness.",
      bad:
        "Chasing high-visibility dashboards or tonight's batch sync while letting source telemetry overwrite itself creates permanent gaps in production and traceability records.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Plant 2 edge buffer at 94%",
          good:
            "Prevents permanent data loss inside the 18-minute deadline, preserving the source of truth needed for both OEE and ERP reconciliation.",
          bad:
            "Temporarily leaves executives looking at slightly delayed KPIs for a few extra minutes—easily mitigated with a brief status update.",
        },
        {
          optionId: "b",
          label: "Executive TV OEE dashboard",
          good:
            "Reduces stakeholder questions briefly if there were no active data-loss risk.",
          bad:
            "Optimizes for optics while letting raw shop-floor data be silently overwritten at Plant 2.",
        },
        {
          optionId: "c",
          label: "ERP-to-MES completion sync lag",
          good:
            "Useful to drain once raw ingestion is safe, especially before end-of-day financial close.",
          bad:
            "A 25-minute queue lag is still fully buffered and recoverable later tonight, unlike an expiring local disk ring buffer.",
        },
      ],
    },
  },
  {
    id: "be-mfg-09",
    role: "backend_engineer",
    theme: "trade_off",
    format: "long_text",
    context:
      "A remote injection-molding facility experiences 2-to-6-hour WAN outages twice a month. Your edge gateway runs a store-and-forward queue that buffers PLC telemetry locally on industrial SSDs before forwarding batches to the cloud MES.",
    prompt:
      "Analyze the trade-offs between (a) uncompressed high-frequency retention with short local TTL, (b) compressed/downsampled long-horizon local buffering, and (c) cloud ingestion backpressure ordering (oldest-first FIFO vs newest-first LIFO after reconnect). State your recommendation and how you would handle reconnect spikes.",
    feedback: {
      recommended:
        "Buffer full-fidelity production/quality/state-change events losslessly on disk with lightweight compression (zstd/gzip in batched segments) for at least 48–72 hours, downsample only redundant high-frequency analog telemetry if storage is tight, and replay FIFO for traceability/audit streams while optionally prioritizing a live side-channel for current machine status. Throttle reconnect replay via token-bucket rate limiting so recovery does not DDoS the cloud ingest tier.",
      good:
        "Strong answers explicitly weigh SSD wear and capacity, regulatory/traceability fidelity vs bandwidth cost, live visibility vs historical completeness on reconnect, and rate-limited replay to avoid thundering herds.",
      bad:
        "Weak answers blindly choose LIFO for everything (risking expired audit/cycle records), ignore SSD write amplification and fill-up behavior, or assume full-speed replay after a 6-hour outage will be absorbed cleanly without rate limiting.",
    },
  },
  {
    id: "be-mfg-10",
    role: "backend_engineer",
    theme: "evaluation",
    format: "yes_no",
    context:
      "Your PLC telemetry table in PostgreSQL has grown to 1.4 billion rows (920 GB) across 6 plants with zero partitioning. Autovacuum now lags by 3 days, retaining 90 days of hot data requires massive DELETE jobs that spike I/O, and single-shift queries routinely hit timeouts.",
    prompt:
      "Is range-partitioning by time (e.g., daily or weekly `recorded_at` partitions) paired with partition-aligned `(plant_id, line_id, recorded_at)` indexing a sound next step before introducing a separate distributed time-series cluster?",
    feedback: {
      recommended:
        "Yes. Time-based partitioning lets you drop expired 90-day data instantly via `DROP TABLE` instead of bloated `DELETE` + VACUUM cycles, dramatically shrinks active index working sets, and avoids the operational complexity of a brand-new database cluster until scale genuinely demands it.",
      good:
        "Exhausting straightforward, high-leverage partitioning inside your existing PostgreSQL stack solves retention bloat, autovacuum lag, and shift-window query pruning with minimal architectural risk.",
      bad:
        "Jumping straight to a separate distributed TSDB migrates application queries, backups, monitoring, and dual-write consistency before proving that PostgreSQL partitioning (or TimescaleDB) falls short.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Turns multi-hour retention DELETEs into O(1) metadata drops, restores autovacuum health, and keeps hot shift indexes resident in RAM.",
          bad:
            "Requires carefully aligning unique constraints/primary keys to include the partition key and planning an online migration from the existing 920 GB table.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Only justified if you already have proven write throughput limits beyond a single partitioned primary or need columnar compression rates that Postgres cannot deliver.",
          bad:
            "Prematurely adds a new distributed datastore and dual-system operational burden when table lifecycle hygiene is the primary bottleneck.",
        },
      ],
    },
  },
  {
    id: "be-mfg-11",
    role: "backend_engineer",
    theme: "situational",
    format: "short_text",
    context:
      "On DST fall-back Sunday, your Ohio plant's night shift (22:00–06:00 America/New_York) runs for 9 real hours instead of 8. Your backend currently converts `shift_date` using a fixed `-05:00` offset and groups production counts by `DATE(event_time)` in local server time, double-counting the repeated 01:00–02:00 hour and misaligning shift totals with payroll.",
    prompt:
      "How should you store event timestamps and compute shift boundaries so DST transitions never corrupt production counts or durations?",
    feedback: {
      recommended:
        "Store all event timestamps in UTC (`timestamptz` / epoch ms) alongside an explicit immutable `shift_id` (and plant IANA timezone string like `America/New_York`) resolved at shift-instance creation time. Compute elapsed shift duration from UTC instants (`ended_at_utc - started_at_utc`) rather than wall-clock subtraction, so fall-back correctly records 9 hours and spring-forward records 7 hours.",
      good:
        "Solid answers combine UTC storage, IANA timezone IDs (never hardcoded numeric offsets), and an explicit materialized shift-instance window (`start_utc`, `end_utc`) rather than ad-hoc `DATE()` truncation.",
      bad:
        "Weak answers use fixed UTC offsets (e.g., `-05:00`), change server OS timezone, or subtract naive local timestamps across DST boundaries.",
    },
  },
  {
    id: "be-mfg-12",
    role: "backend_engineer",
    theme: "problem_solving",
    format: "single_choice",
    context:
      "Two parallel assembly stations simultaneously scan and consume the final unit of an expensive servo-motor lot (`qty_available = 1`). Under PostgreSQL's default `READ COMMITTED` isolation, both requests read `qty_available = 1`, pass the application check `if (qty >= requested)`, and execute `UPDATE inventory_lots SET qty_available = qty_available - 1`—leaving `qty_available = -1`.",
    prompt:
      "Which backend fix most cleanly eliminates negative inventory under concurrent consumption?",
    options: [
      {
        id: "a",
        label:
          "Use an atomic conditional update `UPDATE inventory_lots SET qty_available = qty_available - $1 WHERE lot_id = $2 AND qty_available >= $1 RETURNING qty_available`, paired with a `CHECK (qty_available >= 0)` constraint.",
      },
      {
        id: "b",
        label:
          "Add a Redis cache storing `qty_available` and check it before running the unguarded SQL UPDATE.",
      },
      {
        id: "c",
        label:
          "Add a 50 ms random sleep before the SELECT check so the two stations are less likely to collide.",
      },
    ],
    feedback: {
      recommended:
        "Perform an atomic conditional UPDATE with a `CHECK (qty_available >= 0)` safety net (or acquire a row lock with `SELECT ... FOR UPDATE` inside the same transaction). If zero rows are updated, return a clear conflict/insufficient-stock error.",
      good:
        "Pushing the check-and-decrement into a single atomic database statement serializes concurrent updates on the same lot row without leaving a window for stale reads.",
      bad:
        "A separate Redis check introduces cache-to-DB drift and still races between check and update, while random sleeps merely reduce collision frequency instead of guaranteeing correctness.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Atomic conditional UPDATE + CHECK constraint",
          good:
            "Guarantees strict non-negative inventory under arbitrary concurrency with minimal lock duration and defense-in-depth at the schema level.",
          bad:
            "If one transaction must deduct multiple component lots together, sort `lot_id`s consistently before locking/updating to prevent deadlocks.",
        },
        {
          optionId: "b",
          label: "Check Redis cache before unguarded UPDATE",
          good:
            "Reduces read load on PostgreSQL for non-critical display counts.",
          bad:
            "Creates a classic distributed race condition where both stations see 1 in Redis and still drive PostgreSQL negative.",
        },
        {
          optionId: "c",
          label: "Random 50 ms sleep before SELECT",
          good:
            "Takes only two lines of code to add.",
          bad:
            "Leaves the race condition intact under burst load and needlessly adds latency to every assembly scan.",
        },
      ],
    },
  },
  {
    id: "be-mfg-13",
    role: "backend_engineer",
    theme: "strategic_thinking",
    format: "long_text",
    context:
      "Engineering releases an Engineering Change Order (ECO) replacing capacitor C-104 with C-209 on Product Model X effective next Monday at 00:00 UTC. However, 300 units are already halfway through Work-In-Progress (WIP) under the old spec, and historical builds from last year must still show C-104 during warranty analysis.",
    prompt:
      "Design the BOM versioning and work-order snapshot strategy so mid-run ECOs never retroactively alter historical or active-WIP component requirements.",
    feedback: {
      recommended:
        "Model BOMs as immutable versioned headers (`bom_id`, `product_id`, `version`, `effective_from_utc`, `effective_to_utc`, `status`) with child `bom_items` tied to `bom_version_id`. When a work order is released, pin and snapshot the resolved `bom_version_id` (and optionally copy planned component requirements into `work_order_materials`) so subsequent ECOs only affect newly released orders unless an explicit deviation/rework workflow migrates specific WIP units.",
      good:
        "Comprehensive designs separate mutable draft engineering BOMs from immutable released versions, use explicit effectivity windows (or serial-number cut-ins), snapshot the BOM onto each work order at release, and define a deliberate rework/ECO-cutover process for in-flight WIP.",
      bad:
        "Weak designs edit BOM line items in place, compute historical component usage by joining old serial numbers to the current active BOM, or overlook WIP units that span the ECO effective date.",
    },
  },
  {
    id: "be-mfg-14",
    role: "backend_engineer",
    theme: "risk_assessment",
    format: "yes_no",
    context:
      "A line lead asks your team to expose a `DELETE /api/inspections/:id` and `PATCH /api/inspections/:id` endpoint so operators can quickly overwrite or delete signed-off torque inspection results when they mistype a value or accidentally double-scan a barcode.",
    prompt:
      "Should you ship direct in-place UPDATE/DELETE endpoints on signed-off quality records to unblock operators quickly?",
    feedback: {
      recommended:
        "No. Ship an explicit void-and-supersede workflow (new record linked to the original, mandatory reason code, supervisor approval if signed off) so usability improves without destroying traceability.",
      good:
        "Refusing destructive mutations on signed-off QA records prevents compliance failures, hides systemic tooling errors, and protects your company during recalls or customer disputes.",
      bad:
        "Allowing direct edits or deletions silently erases evidence of failed torque events, breaks ISO/FDA auditability, and creates a high-severity fraud/compliance vulnerability.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Marginally faster for an operator in the short term when there is no formal rework UI.",
          bad:
            "Destroys audit history, makes it impossible to distinguish genuine typos from hidden quality failures, and fails regulatory audits.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Preserves every original measurement while giving operators a fast, auditable way to attach a corrected reading with context.",
          bad:
            "Requires a small amount of extra UI/API work to display active vs superseded records cleanly in the operator console.",
        },
      ],
    },
  },
  {
    id: "be-mfg-15",
    role: "backend_engineer",
    theme: "decision_making",
    format: "long_text",
    context:
      "When a finished pallet is wrapped, three systems must agree: the MES PostgreSQL database records pallet completion, the Warehouse Management System (WMS) API registers the pallet location, and an event is published to the ERP Kafka topic for finished-goods receipt.",
    prompt:
      "Compare using distributed Two-Phase Commit (2PC/XA) across MES, WMS, and Kafka versus the transactional outbox pattern with at-least-once delivery and idempotent consumers. Explain which you would choose for a manufacturing floor and how you handle partial failures.",
    feedback: {
      recommended:
        "Choose the transactional outbox pattern with at-least-once delivery and idempotent consumers. Commit the MES pallet completion and an `outbox_events` row in a single local PostgreSQL transaction, then let a relay worker publish to Kafka and invoke WMS with a deterministic `pallet_id` idempotency key. Handle partial failures with exponential backoff retries, dead-letter queues, and a scheduled reconciliation job alerting on pallets stuck in `pending_wms_sync` beyond SLA.",
      good:
        "Strong answers highlight why 2PC blocks shop-floor transactions whenever WMS or WAN hiccups, couples failure domains, and degrades throughput, whereas the outbox keeps local floor operations fast, atomic, and resilient to downstream downtime.",
      bad:
        "Weak answers attempt dual-writes directly inside the HTTP handler (`db.commit()` then `kafka.send()` with no outbox), recommend 2PC over unreliable plant-to-cloud links, or forget consumer idempotency and dead-letter monitoring.",
    },
  },
  {
    id: "be-mfg-16",
    role: "backend_engineer",
    theme: "leadership",
    format: "single_choice",
    context:
      "Your company operates four assembly lines built by different PLC integrators, each publishing slightly different MQTT payload shapes for cycle counts and alarms. Onboarding a fifth line next quarter will stall backend engineers if every line keeps needing bespoke parser code.",
    prompt:
      "Which standardization approach best balances vendor autonomy with long-term backend maintainability?",
    options: [
      {
        id: "a",
        label:
          "Publish a canonical, versioned telemetry envelope contract (with unit-explicit fields and an extensible `vendor_meta` map), provide a conformance test harness for integrators, and isolate legacy line translation in edge adapters.",
      },
      {
        id: "b",
        label:
          "Accept arbitrary vendor JSON directly into core MES business logic and write line-specific `if (lineId === ...)` branches in every downstream consumer.",
      },
      {
        id: "c",
        label:
          "Halt the fifth line's launch until all four existing lines are physically rewritten to use identical PLC hardware and firmware.",
      },
    ],
    feedback: {
      recommended:
        "Define a canonical versioned contract at the ingestion boundary, ship a self-serve contract validator to integrators before commissioning, and map legacy lines via thin edge adapters.",
      good:
        "Decoupling core MES logic from vendor dialects keeps downstream OEE, alerting, and traceability services simple while allowing pragmatic adapter-based migration for existing lines.",
      bad:
        "Spreading vendor-specific conditionals across core services multiplies bugs on every feature change, while demanding hardware replacement on four live lines is prohibitively expensive and blocks expansion.",
      choiceBreakdown: [
        {
          optionId: "a",
          label: "Canonical contract + edge adapters + conformance harness",
          good:
            "Gives integrators clear acceptance criteria early, protects core MES domain models, and scales cleanly as more lines come online.",
          bad:
            "Requires upfront investment to document the contract, maintain adapter configs, and keep the validator CLI current.",
        },
        {
          optionId: "b",
          label: "Line-specific conditionals inside core MES consumers",
          good:
            "Looks fastest for the very first custom line.",
          bad:
            "Creates brittle spaghetti logic where every new vendor format forces regression testing across OEE, ERP sync, and alerting.",
        },
        {
          optionId: "c",
          label: "Block launch until all PLC hardware is unified",
          good:
            "Theoretically removes long-term adapter maintenance once finished.",
          bad:
            "Unrealistic capital cost and multi-month production downtime; software boundaries should absorb vendor heterogeneity.",
        },
      ],
    },
  },
  {
    id: "be-mfg-17",
    role: "backend_engineer",
    theme: "resource_allocation",
    format: "short_text",
    context:
      "You have 15 engineering story points left in a two-week sprint and three competing backend requests: (A) Build automated dead-letter queue (DLQ) replay tooling for failed ERP goods-receipt events (currently costing ops 4 hours/week of manual SQL fixes), (B) Optimize the slow 8-minute lot-recall genealogy query down to <10 seconds ahead of an upcoming customer audit, and (C) Build a new custom PDF shift-summary email layout requested by one plant manager.",
    prompt:
      "How would you allocate the remaining capacity across A, B, and C, and what is your rationale?",
    feedback: {
      recommended:
        "Fund (B) first to de-risk the upcoming customer audit and regulatory recall SLA, then tackle (A) next (or deliver a minimal safe CLI replay script) to eliminate error-prone manual SQL writes to production. Defer (C) to a later sprint or offer a lightweight CSV/dashboard export as a stopgap.",
      good:
        "Strong answers rank audit/compliance readiness and elimination of manual production DB edits ahead of cosmetic single-stakeholder reporting, while explicitly communicating the trade-off and interim workaround for (C).",
      bad:
        "Weak answers spend scarce backend sprint capacity polishing a custom PDF layout while leaving audit SLAs failing and engineers running hand-crafted SQL mutations against live ERP sync tables.",
    },
  },
  {
    id: "be-mfg-18",
    role: "backend_engineer",
    theme: "prioritization",
    format: "yes_no",
    context:
      "Your CTO asks whether the backend team should build a multi-region active-active failover architecture for the corporate OEE analytics dashboard this quarter. Meanwhile, three factories still run unmonitored edge gateways with no persistent store-and-forward queue—so any 10-minute ISP blip permanently drops production counts.",
    prompt:
      "Should you prioritize building multi-region active-active failover for the OEE dashboard ahead of hardening persistent edge store-and-forward durability at the plants?",
    feedback: {
      recommended:
        "No. Fix the single-point-of-data-loss vulnerability at the factory edge first; active-active cloud failover cannot recover telemetry that never left the plant during a routine WAN drop.",
      good:
        "Matching reliability engineering to the actual failure frequency gives dramatically higher ROI: ISP blips happen monthly and cause permanent data loss, while full cloud-region outages are rare and only temporarily affect read-only analytics.",
      bad:
        "Multi-region active-active is expensive, complex to operate (conflict resolution, cross-region replication lag), and delivers zero protection against the #1 real-world outage mode on the shop floor.",
      choiceBreakdown: [
        {
          optionId: "yes",
          label: "Yes",
          good:
            "Improves availability of the corporate dashboard specifically during a catastrophic cloud-region outage.",
          bad:
            "Burns quarters of engineering effort while leaving routine 10-minute plant ISP drops silently corrupting production data every month.",
        },
        {
          optionId: "no",
          label: "No",
          good:
            "Eliminates the highest-frequency, irreversible data-loss risk first and delivers clean inputs to whatever cloud topology you run later.",
          bad:
            "Requires pushing back diplomatically on an executive idea with clear outage-history metrics and cost comparisons.",
        },
      ],
    },
  },
  {
    id: "be-mfg-19",
    role: "backend_engineer",
    theme: "trade_off",
    format: "short_text",
    context:
      "Line supervisors want a live OEE dashboard (Availability × Performance × Quality) updating every 15 seconds across 30 lines, while plant directors frequently filter historical OEE across arbitrary 30-to-180-day windows. Computing raw OEE on the fly scans millions of cycle and downtime rows per request.",
    prompt:
      "Describe the hybrid aggregation strategy you would use to balance 15-second live freshness, fast historical queries, and late-arriving edge data corrections.",
    feedback: {
      recommended:
        "Maintain incremental 1-minute or 5-minute rollup buckets (`oee_buckets` keyed by `line_id, bucket_start_utc, shift_id` storing additive numerators/denominators like `good_count`, `total_count`, `planned_sec`, `downtime_sec`) for fast historical slicing, unioned with the current unclosed minute from hot raw tables for 15-second live freshness. Store raw components (never pre-divided percentages) so late-arriving edge records simply mark affected buckets dirty and trigger an idempotent recompute.",
      good:
        "Key technical points include storing additive base metrics rather than averaging pre-computed OEE percentages (which is mathematically wrong), combining rollups with a thin live tail, and supporting dirty-bucket invalidation for late-arriving offline data.",
      bad:
        "Weak answers pre-compute only the final OEE percentage (making multi-shift rollups mathematically inaccurate), run full raw scans on every dashboard poll, or ignore how backfilled telemetry from WAN outages updates historical buckets.",
    },
  },
  {
    id: "be-mfg-20",
    role: "backend_engineer",
    theme: "evaluation",
    format: "long_text",
    context:
      "Finance discovered a 3.2% unexplained inventory variance between MES physical build counts and ERP finished-goods/scrap balances over the last quarter. The nightly reconciliation script currently returns exit code 0 as long as no HTTP 500 occurs, and it sums only completed work orders while ignoring partial lot splits and rework scrap.",
    prompt:
      "Detail how you would audit and redesign the MES-to-ERP reconciliation job to detect, classify, and surface inventory drift automatically before quarter-end close.",
    feedback: {
      recommended:
        "Perform a double-entry balance check per SKU, plant, and lot across a bounded accounting window: `opening_wip + issues - (good_receipts + scrap + returns + closing_wip) = 0`. Include partial lot splits, rework loops, and in-transit outbox events in the query scope so timing skew is separated from genuine quantity drift. Output structured discrepancy records classified by root cause (missing sync, duplicate receipt, unrecorded scrap, unit-of-measure mismatch), alert on non-zero variance above a tiny tolerance (even when HTTP statuses are 200), and emit reconciliation metrics to monitoring.",
      good:
        "Thorough evaluations critique the false-green HTTP 200 check, enforce mass-balance conservation including WIP/scrap/splits, distinguish transient in-flight lag from true variance, and propose automated alerting plus replayable discrepancy artifacts.",
      bad:
        "Weak evaluations only add retry loops to the HTTP calls, ignore partial splits and rework states, or suggest manually resetting ERP balances to match MES without explaining where the missing 3.2% went.",
    },
  },
];
