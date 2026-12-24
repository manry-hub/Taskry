import { z } from "zod";

/** Maximum serialized Excalidraw scene size (5 MB) to protect DB rows from runaway embedded images. */
export const MAX_CANVAS_SCENE_BYTES = 5 * 1024 * 1024;

export const canvasSceneSchema = z.object({
  elements: z.array(z.unknown()).default([]),
  appState: z.record(z.string(), z.unknown()).default({}),
  files: z.record(z.string(), z.unknown()).default({}),
});

export const createCanvasSchema = z.object({
  id: z.string().min(1).max(120).optional(),
  title: z.string().trim().min(1).max(200).default("Untitled Canvas"),
  scene: canvasSceneSchema.optional(),
});

export const updateCanvasSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    scene: canvasSceneSchema.optional(),
  })
  .refine((data) => data.title !== undefined || data.scene !== undefined, {
    message: "At least one of `title` or `scene` must be provided.",
  });

/** Returns UTF-8 byte length of a serialized JSON payload. */
export function estimateJsonByteLength(json: string): number {
  return new TextEncoder().encode(json).byteLength;
}
