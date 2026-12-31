import { z } from "zod";
import { isValidTimeZone } from "@/lib/utils/notifications";

const httpsEndpointSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Push endpoint must be a valid https:// URL." },
  );

export const pushSubscriptionPayloadSchema = z.object({
  endpoint: httpsEndpointSchema,
  keys: z.object({
    p256dh: z.string().trim().min(16).max(512),
    auth: z.string().trim().min(8).max(256),
  }),
  timezone: z
    .string()
    .trim()
    .max(64)
    .optional()
    .transform((tz) => (isValidTimeZone(tz) ? tz! : "UTC")),
});

export const unsubscribePushSchema = z.object({
  endpoint: httpsEndpointSchema,
});

export const testPushSchema = z
  .object({
    endpoint: httpsEndpointSchema.optional(),
  })
  .optional();

export type PushSubscriptionInput = z.infer<typeof pushSubscriptionPayloadSchema>;
