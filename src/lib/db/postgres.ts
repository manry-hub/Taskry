import { Pool } from "pg";
import {
  createEmptyTaskryDocument,
  taskryDocumentSchema,
} from "@/lib/validations/taskry";
import type { TaskryDocument, TasksApiPayload } from "@/types/taskry";

const STATE_ROW_ID = "default";

export class DatabaseConfigError extends Error {
  constructor(message = "Missing DATABASE_URL environment variable.") {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

export class DatabaseConflictError extends Error {
  constructor(message = "Version conflict (409): remote state has changed.") {
    super(message);
    this.name = "DatabaseConflictError";
  }
}

export class DatabaseStorageError extends Error {
  constructor(message = "PostgreSQL storage operation failed.") {
    super(message);
    this.name = "DatabaseStorageError";
  }
}

const globalForPg = globalThis as unknown as {
  taskryPgPool?: Pool;
  taskrySchemaInitialized?: boolean;
};

function buildPoolConfig(connectionString: string) {
  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");
  const sslDisabled = connectionString.includes("sslmode=disable");

  if (isLocal || sslDisabled) {
    return { connectionString, max: 5 };
  }

  // Strip sslmode from URL so pg-connection-string does not override rejectUnauthorized: false
  try {
    const parsed = new URL(connectionString);
    parsed.searchParams.delete("sslmode");
    return {
      connectionString: parsed.toString(),
      max: 5,
      ssl: { rejectUnauthorized: false },
    };
  } catch {
    return {
      connectionString,
      max: 5,
      ssl: { rejectUnauthorized: false },
    };
  }
}

/** Returns a serverless-safe singleton PostgreSQL connection pool. */
export function getPostgresPool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new DatabaseConfigError();
  }

  if (!globalForPg.taskryPgPool) {
    globalForPg.taskryPgPool = new Pool(buildPoolConfig(connectionString));
  }

  return globalForPg.taskryPgPool;
}

/** Ensures the taskry_state table exists before reading or writing. */
async function ensureSchema(pool: Pool): Promise<void> {
  if (globalForPg.taskrySchemaInitialized) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS taskry_state (
      id TEXT PRIMARY KEY,
      version INTEGER NOT NULL DEFAULT 1,
      document JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  globalForPg.taskrySchemaInitialized = true;
}

interface TaskryStateRow {
  document: unknown;
  version: number;
}

/**
 * Reads the canonical TaskryDocument and monotonic version (as `sha`) from PostgreSQL.
 * Auto-seeds an empty schemaVersion 1 row when no state exists yet.
 */
export async function readTaskryDocument(): Promise<TasksApiPayload> {
  const pool = getPostgresPool();

  try {
    await ensureSchema(pool);
    const existing = await pool.query<TaskryStateRow>(
      "SELECT document, version FROM taskry_state WHERE id = $1",
      [STATE_ROW_ID],
    );

    if (existing.rows.length > 0) {
      const row = existing.rows[0];
      const document = taskryDocumentSchema.parse(row.document);
      return { document, sha: String(row.version) };
    }

    const emptyDoc = createEmptyTaskryDocument();
    const seeded = await pool.query<TaskryStateRow>(
      `
        INSERT INTO taskry_state (id, version, document)
        VALUES ($1, 1, $2::jsonb)
        ON CONFLICT (id) DO NOTHING
        RETURNING document, version
      `,
      [STATE_ROW_ID, JSON.stringify(emptyDoc)],
    );

    if (seeded.rows.length > 0) {
      const row = seeded.rows[0];
      return {
        document: taskryDocumentSchema.parse(row.document),
        sha: String(row.version),
      };
    }

    const refetched = await pool.query<TaskryStateRow>(
      "SELECT document, version FROM taskry_state WHERE id = $1",
      [STATE_ROW_ID],
    );
    const row = refetched.rows[0];
    return {
      document: taskryDocumentSchema.parse(row.document),
      sha: String(row.version),
    };
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/**
 * Atomically updates the TaskryDocument in PostgreSQL using optimistic concurrency
 * control on `version`. Throws DatabaseConflictError (409) on version mismatch.
 */
export async function writeTaskryDocument(
  document: TaskryDocument,
  expectedSha: string,
): Promise<TasksApiPayload> {
  const validatedDocument = taskryDocumentSchema.parse(document);
  const expectedVersion = Number.parseInt(expectedSha, 10);
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
    throw new DatabaseConflictError("Invalid version token.");
  }

  const pool = getPostgresPool();

  try {
    await ensureSchema(pool);
    const updated = await pool.query<{ version: number }>(
      `
        UPDATE taskry_state
        SET document = $1::jsonb,
            version = version + 1,
            updated_at = NOW()
        WHERE id = $2 AND version = $3
        RETURNING version
      `,
      [JSON.stringify(validatedDocument), STATE_ROW_ID, expectedVersion],
    );

    if (updated.rows.length === 0) {
      throw new DatabaseConflictError();
    }

    return {
      document: validatedDocument,
      sha: String(updated.rows[0].version),
    };
  } catch (error: unknown) {
    if (
      error instanceof DatabaseConfigError ||
      error instanceof DatabaseConflictError
    ) {
      throw error;
    }
    throw new DatabaseStorageError();
  }
}

/** Performs a lightweight read-only query to verify database connectivity and keep the instance active. */
export async function checkDatabaseHealth(): Promise<{
  ok: true;
  hasState: boolean;
  checkedAt: string;
}> {
  const pool = getPostgresPool();

  try {
    await ensureSchema(pool);
    const result = await pool.query<{ version: number }>(
      "SELECT version FROM taskry_state WHERE id = $1",
      [STATE_ROW_ID],
    );

    return {
      ok: true,
      hasState: result.rows.length > 0,
      checkedAt: new Date().toISOString(),
    };
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) {
      throw error;
    }
    throw new DatabaseStorageError();
  }
}
