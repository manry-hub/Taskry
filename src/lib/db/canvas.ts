import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import {
  DatabaseConfigError,
  DatabaseStorageError,
  getPostgresPool,
} from "@/lib/db/postgres";
import {
  MAX_CANVAS_SCENE_BYTES,
  canvasSceneSchema,
  estimateJsonByteLength,
} from "@/lib/validations/canvas";
import type { CanvasRecord, CanvasScene, CanvasSummary } from "@/types/canvas";

const globalForCanvasPg = globalThis as unknown as {
  taskryCanvasSchemaInitialized?: boolean;
};

export class CanvasTooLargeError extends Error {
  readonly bytes: number;
  constructor(bytes: number) {
    super(
      `Canvas is too large to save (${Math.round(bytes / 1024)} KB, limit ${
        MAX_CANVAS_SCENE_BYTES / 1024 / 1024
      } MB). Try removing large embedded images.`,
    );
    this.name = "CanvasTooLargeError";
    this.bytes = bytes;
  }
}

export class CanvasNotFoundError extends Error {
  constructor() {
    super("Canvas not found.");
    this.name = "CanvasNotFoundError";
  }
}

export class CanvasConflictError extends Error {
  constructor(message = "Canvas with this ID already exists.") {
    super(message);
    this.name = "CanvasConflictError";
  }
}

async function ensureCanvasSchema(pool: Pool): Promise<void> {
  if (globalForCanvasPg.taskryCanvasSchemaInitialized) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS taskry_canvases (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      scene JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  globalForCanvasPg.taskryCanvasSchemaInitialized = true;
}

interface CanvasSummaryRow {
  id: string;
  title: string;
  created_at: Date | string;
  updated_at: Date | string;
}

interface CanvasFullRow extends CanvasSummaryRow {
  scene: unknown;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapSummary(row: CanvasSummaryRow): CanvasSummary {
  return {
    id: row.id,
    title: row.title,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function mapRecord(row: CanvasFullRow): CanvasRecord {
  return {
    ...mapSummary(row),
    scene: canvasSceneSchema.parse(row.scene),
  };
}

/** Lists lightweight canvas summaries ordered by most recently updated. */
export async function listCanvases(): Promise<CanvasSummary[]> {
  const pool = getPostgresPool();
  try {
    await ensureCanvasSchema(pool);
    const result = await pool.query<CanvasSummaryRow>(
      `
        SELECT id, title, created_at, updated_at
        FROM taskry_canvases
        ORDER BY updated_at DESC
      `,
    );
    return result.rows.map(mapSummary);
  } catch (error: unknown) {
    if (error instanceof DatabaseConfigError) throw error;
    throw new DatabaseStorageError();
  }
}

/** Fetches a single full canvas record (including Excalidraw scene). */
export async function getCanvasById(id: string): Promise<CanvasRecord> {
  const pool = getPostgresPool();
  try {
    await ensureCanvasSchema(pool);
    const result = await pool.query<CanvasFullRow>(
      `
        SELECT id, title, scene, created_at, updated_at
        FROM taskry_canvases
        WHERE id = $1
      `,
      [id],
    );
    if (result.rows.length === 0) {
      throw new CanvasNotFoundError();
    }
    return mapRecord(result.rows[0]);
  } catch (error: unknown) {
    if (
      error instanceof DatabaseConfigError ||
      error instanceof CanvasNotFoundError
    ) {
      throw error;
    }
    throw new DatabaseStorageError();
  }
}

/** Creates a new canvas row in PostgreSQL. */
export async function createCanvas(input: {
  id?: string;
  title: string;
  scene?: CanvasScene;
}): Promise<CanvasRecord> {
  const scene = canvasSceneSchema.parse(input.scene ?? {});
  const json = JSON.stringify(scene);
  const bytes = estimateJsonByteLength(json);
  if (bytes > MAX_CANVAS_SCENE_BYTES) {
    throw new CanvasTooLargeError(bytes);
  }

  const id = input.id?.trim() || randomUUID();
  const pool = getPostgresPool();

  try {
    await ensureCanvasSchema(pool);
    const result = await pool.query<CanvasFullRow>(
      `
        INSERT INTO taskry_canvases (id, title, scene)
        VALUES ($1, $2, $3::jsonb)
        RETURNING id, title, scene, created_at, updated_at
      `,
      [id, input.title.trim() || "Untitled Canvas", json],
    );
    return mapRecord(result.rows[0]);
  } catch (error: unknown) {
    if (
      error instanceof DatabaseConfigError ||
      error instanceof CanvasTooLargeError
    ) {
      throw error;
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === "23505"
    ) {
      throw new CanvasConflictError();
    }
    throw new DatabaseStorageError();
  }
}

/** Updates a canvas title and/or Excalidraw scene (with size limit guard). */
export async function upsertCanvas(
  id: string,
  patch: { title?: string; scene?: CanvasScene },
): Promise<CanvasRecord> {
  let sceneJson: string | null = null;
  if (patch.scene !== undefined) {
    const parsedScene = canvasSceneSchema.parse(patch.scene);
    sceneJson = JSON.stringify(parsedScene);
    const bytes = estimateJsonByteLength(sceneJson);
    if (bytes > MAX_CANVAS_SCENE_BYTES) {
      throw new CanvasTooLargeError(bytes);
    }
  }

  const pool = getPostgresPool();

  try {
    await ensureCanvasSchema(pool);
    const result = await pool.query<CanvasFullRow>(
      `
        UPDATE taskry_canvases
        SET title = COALESCE($2, title),
            scene = COALESCE($3::jsonb, scene),
            updated_at = NOW()
        WHERE id = $1
        RETURNING id, title, scene, created_at, updated_at
      `,
      [id, patch.title?.trim() ?? null, sceneJson],
    );

    if (result.rows.length === 0) {
      throw new CanvasNotFoundError();
    }
    return mapRecord(result.rows[0]);
  } catch (error: unknown) {
    if (
      error instanceof DatabaseConfigError ||
      error instanceof CanvasNotFoundError ||
      error instanceof CanvasTooLargeError
    ) {
      throw error;
    }
    throw new DatabaseStorageError();
  }
}

/** Deletes a canvas row by ID. */
export async function deleteCanvasById(id: string): Promise<void> {
  const pool = getPostgresPool();
  try {
    await ensureCanvasSchema(pool);
    const result = await pool.query(
      "DELETE FROM taskry_canvases WHERE id = $1",
      [id],
    );
    if ((result.rowCount ?? 0) === 0) {
      throw new CanvasNotFoundError();
    }
  } catch (error: unknown) {
    if (
      error instanceof DatabaseConfigError ||
      error instanceof CanvasNotFoundError
    ) {
      throw error;
    }
    throw new DatabaseStorageError();
  }
}
