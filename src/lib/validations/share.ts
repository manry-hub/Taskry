import { z } from "zod";
import { updateCanvasSchema } from "@/lib/validations/canvas";

export const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{24,96}$/;
export const MAX_SHARED_NOTE_TITLE_LENGTH = 300;
export const MAX_SHARED_NOTE_CONTENT_LENGTH = 500_000;

export const shareResourceTypeSchema = z.enum(["canvas", "note"]);
export const shareAccessSchema = z.enum(["view", "edit"]);

export const shareTokenSchema = z
  .string()
  .trim()
  .regex(SHARE_TOKEN_PATTERN, "Invalid share link token.");

export const upsertShareSchema = z.object({
  resourceType: shareResourceTypeSchema,
  resourceId: z.string().trim().min(1).max(200),
  access: shareAccessSchema,
  regenerate: z.boolean().optional(),
});

export const publicUpdateNoteSchema = z
  .object({
    title: z.string().max(MAX_SHARED_NOTE_TITLE_LENGTH).optional(),
    content: z.string().max(MAX_SHARED_NOTE_CONTENT_LENGTH).optional(),
  })
  .refine((data) => data.title !== undefined || data.content !== undefined, {
    message: "At least one of `title` or `content` must be provided.",
  });

export const publicUpdateCanvasSchema = updateCanvasSchema;
