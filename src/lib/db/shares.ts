import { randomBytes, randomUUID } from "node:crypto";
import type { Pool } from "pg";
import {
  DatabaseConfigError,
  DatabaseStorageError,
  getPostgresPool,
} from "@/lib/db/postgres";
import type {
  ShareAccess,
  ShareRecord,
  ShareResourceType,
} from "@/types/share";

const globalForSharesPg = globalThis as unknown as {
  taskrySharesSchemaInitialized?: boolean;
};

export class ShareNotFoundError extends Error {
  constructor(message = "Share link not found.") {
    super(message);
    this.name = "ShareNotFoundError";
  }
}

async function ensureSharesSchema(pool: Pool): Promise<void> {
  if (globalForSharesPg.taskrySharesSchemaInitialized) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS taskry_shares (
      id TEXT PRIMARY KEY,
      token TEXT UNIQUE NOT NULL,
      resource_type TEXT NOT NULL CHECK (resource_type IN ('canvas', 'note')),
      resource_id TEXT NOT NULL,
      access TEXT NOT NULL CHECK (access IN ('view', 'edit')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (resource_type, resource_id)
    );
  `);
  globalForSharesPg.taskrySharesSchemaInitialized = true;
}

interface ShareRow {
  id: string;
  token: string;
  resource_type: ShareResourceType;
  resource_id: string;
  access: ShareAccess;
  created_at: Date | string;
  updated_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapShareRow(row: ShareRow): ShareRecord {
  return {
    id: row.id,
    token: row.token,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    access: row.access,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

/** Generates a high-entropy URL-safe share token (32 chars from 24 random bytes). */
export function generateShareToken(): string {
  return randomBytes(24).toString("base64url");
}

/** Lists all active public share records ordered by most recently updated. */
export async function listActiveShares(): Promise<ShareRecord[]> {
  const pool = getPostgresPool();
  try {
    await ensureSharesSchema(pool);
    const result = await pool.query<ShareRow>(
      `
        SELECT id, token, resource_type, resource_id, access, created_at, updated_at
        FROM taskry_shares
        ORDER BY updated_at DESC
      `,
    );
    return result.rows.map(mapShareRow);
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/** Looks up the active share record for a specific canvas or note. */
export async function getShareByResource(
  resourceType: ShareResourceType,
  resourceId: string,
): Promise<ShareRecord | null> {
  const pool = getPostgresPool();
  try {
    await ensureSharesSchema(pool);
    const result = await pool.query<ShareRow>(
      `
        SELECT id, token, resource_type, resource_id, access, created_at, updated_at
        FROM taskry_shares
        WHERE resource_type = $1 AND resource_id = $2
      `,
      [resourceType, resourceId],
    );
    return result.rows.length > 0 ? mapShareRow(result.rows[0]) : null;
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/** Looks up an active share record by its public token. */
export async function getShareByToken(token: string): Promise<ShareRecord | null> {
  const pool = getPostgresPool();
  try {
    await ensureSharesSchema(pool);
    const result = await pool.query<ShareRow>(
      `
        SELECT id, token, resource_type, resource_id, access, created_at, updated_at
        FROM taskry_shares
        WHERE token = $1
      `,
      [token],
    );
    return result.rows.length > 0 ? mapShareRow(result.rows[0]) : null;
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/**
 * Creates or updates a share grant for a canvas or note.
 * Preserves the existing token when switching `view` <-> `edit` unless `regenerate` is true.
 */
export async function upsertShare(input: {
  resourceType: ShareResourceType;
  resourceId: string;
  access: ShareAccess;
  regenerate?: boolean;
}): Promise<ShareRecord> {
  const pool = getPostgresPool();
  const nextId = randomUUID();
  const nextToken = generateShareToken();
  const shouldRegenerate = Boolean(input.regenerate);

  try {
    await ensureSharesSchema(pool);
    const result = await pool.query<ShareRow>(
      `
        INSERT INTO taskry_shares (id, token, resource_type, resource_id, access)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (resource_type, resource_id) DO UPDATE
        SET access = EXCLUDED.access,
            token = CASE WHEN $6 THEN EXCLUDED.token ELSE taskry_shares.token END,
            updated_at = NOW()
        RETURNING id, token, resource_type, resource_id, access, created_at, updated_at
      `,
      [
        nextId,
        nextToken,
        input.resourceType,
        input.resourceId,
        input.access,
        shouldRegenerate,
      ],
    );
    return mapShareRow(result.rows[0]);
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/** Revokes an active share link by its row ID. */
export async function revokeShareById(id: string): Promise<void> {
  const pool = getPostgresPool();
  try {
    await ensureSharesSchema(pool);
    const result = await pool.query(
      "DELETE FROM taskry_shares WHERE id = $1",
      [id],
    );
    if ((result.rowCount ?? 0) === 0) {
      throw new ShareNotFoundError();
    }
  } catch (error: unknown) {
    if (
      error instanceof DatabaseConfigError ||
      error instanceof ShareNotFoundError
    ) {
      throw error;
    }
    throw new DatabaseStorageError();
  }
}
