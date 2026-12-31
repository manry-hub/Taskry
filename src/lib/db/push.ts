import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import {
  DatabaseConfigError,
  DatabaseStorageError,
  getPostgresPool,
} from "@/lib/db/postgres";

export interface PushSubscriptionRecord {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

const globalForPushPg = globalThis as unknown as {
  taskryPushSchemaInitialized?: boolean;
};

async function ensurePushSchema(pool: Pool): Promise<void> {
  if (globalForPushPg.taskryPushSchemaInitialized) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS taskry_push_subscriptions (
      id TEXT PRIMARY KEY,
      endpoint TEXT UNIQUE NOT NULL,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'UTC',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS taskry_push_sent (
      alert_key TEXT PRIMARY KEY,
      sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  globalForPushPg.taskryPushSchemaInitialized = true;
}

interface PushSubscriptionRow {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  timezone: string;
  created_at: Date | string;
  updated_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}

function mapPushRow(row: PushSubscriptionRow): PushSubscriptionRecord {
  return {
    id: row.id,
    endpoint: row.endpoint,
    p256dh: row.p256dh,
    auth: row.auth,
    timezone: row.timezone || "UTC",
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

/** Inserts or updates a browser Web Push subscription keyed by its endpoint URL. */
export async function upsertPushSubscription(input: {
  endpoint: string;
  p256dh: string;
  auth: string;
  timezone: string;
}): Promise<PushSubscriptionRecord> {
  const pool = getPostgresPool();
  const id = randomUUID();
  try {
    await ensurePushSchema(pool);
    const result = await pool.query<PushSubscriptionRow>(
      `
        INSERT INTO taskry_push_subscriptions (id, endpoint, p256dh, auth, timezone)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (endpoint) DO UPDATE
        SET p256dh = EXCLUDED.p256dh,
            auth = EXCLUDED.auth,
            timezone = EXCLUDED.timezone,
            updated_at = NOW()
        RETURNING id, endpoint, p256dh, auth, timezone, created_at, updated_at
      `,
      [id, input.endpoint, input.p256dh, input.auth, input.timezone || "UTC"],
    );
    return mapPushRow(result.rows[0]);
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/** Deletes a push subscription by its endpoint URL (no-op if absent). */
export async function deletePushSubscriptionByEndpoint(
  endpoint: string,
): Promise<boolean> {
  const pool = getPostgresPool();
  try {
    await ensurePushSchema(pool);
    const result = await pool.query(
      "DELETE FROM taskry_push_subscriptions WHERE endpoint = $1",
      [endpoint],
    );
    return (result.rowCount ?? 0) > 0;
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/** Lists all active Web Push subscriptions. */
export async function listPushSubscriptions(): Promise<
  PushSubscriptionRecord[]
> {
  const pool = getPostgresPool();
  try {
    await ensurePushSchema(pool);
    const result = await pool.query<PushSubscriptionRow>(
      `
        SELECT id, endpoint, p256dh, auth, timezone, created_at, updated_at
        FROM taskry_push_subscriptions
        ORDER BY updated_at DESC
      `,
    );
    return result.rows.map(mapPushRow);
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/** Returns all sent push alert keys within the recent deduplication window. */
export async function listSentPushAlertKeys(): Promise<Set<string>> {
  const pool = getPostgresPool();
  try {
    await ensurePushSchema(pool);
    const result = await pool.query<{ alert_key: string }>(
      `
        SELECT alert_key
        FROM taskry_push_sent
        WHERE sent_at > NOW() - INTERVAL '7 days'
      `,
    );
    return new Set(result.rows.map((r) => r.alert_key));
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/** Records successfully dispatched alert keys and prunes entries older than 7 days. */
export async function markPushAlertKeysSent(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const pool = getPostgresPool();
  try {
    await ensurePushSchema(pool);
    await pool.query(
      `
        INSERT INTO taskry_push_sent (alert_key)
        SELECT unnest($1::text[])
        ON CONFLICT (alert_key) DO NOTHING
      `,
      [keys],
    );
    await pool.query(
      "DELETE FROM taskry_push_sent WHERE sent_at <= NOW() - INTERVAL '7 days'",
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}
