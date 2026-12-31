import { sendNotification } from "web-push";
import {
  deletePushSubscriptionByEndpoint,
  type PushSubscriptionRecord,
} from "@/lib/db/push";

export interface VapidConfig {
  publicKey: string;
  privateKey: string;
  subject: string;
}

export interface WebPushPayload {
  title: string;
  body: string;
  tag?: string;
  url?: string;
}

/** Reads VAPID configuration from server-only environment variables. */
export function getVapidConfig(): VapidConfig | null {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  if (!publicKey || !privateKey) return null;

  const subject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:admin@taskry.local";
  return { publicKey, privateKey, subject };
}

/** Returns true when both VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are set. */
export function isWebPushConfigured(): boolean {
  return getVapidConfig() !== null;
}

export type PushSendOutcome = "sent" | "removed" | "failed" | "unconfigured";

/**
 * Sends a single encrypted Web Push payload to a stored subscription.
 * Automatically deletes subscriptions that respond with HTTP 404 or 410 (expired/revoked).
 */
export async function sendWebPushNotification(
  subscription: PushSubscriptionRecord,
  payload: WebPushPayload,
): Promise<PushSendOutcome> {
  const vapid = getVapidConfig();
  if (!vapid) return "unconfigured";

  try {
    await sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      },
      JSON.stringify({
        title: payload.title,
        body: payload.body,
        tag: payload.tag,
        url: payload.url ?? "/",
      }),
      {
        vapidDetails: {
          subject: vapid.subject,
          publicKey: vapid.publicKey,
          privateKey: vapid.privateKey,
        },
        TTL: 3600,
      },
    );
    return "sent";
  } catch (error: unknown) {
    const statusCode =
      typeof error === "object" &&
      error !== null &&
      "statusCode" in error &&
      typeof (error as { statusCode?: unknown }).statusCode === "number"
        ? (error as { statusCode: number }).statusCode
        : null;

    if (statusCode === 404 || statusCode === 410) {
      await deletePushSubscriptionByEndpoint(subscription.endpoint).catch(
        () => {},
      );
      return "removed";
    }

    return "failed";
  }
}
