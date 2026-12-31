import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkAppAuth } from "@/lib/auth/session";
import {
  NO_STORE_HEADERS,
  handleDatabaseRouteError,
} from "@/lib/db/api-errors";
import {
  deletePushSubscriptionByEndpoint,
  listPushSubscriptions,
  upsertPushSubscription,
} from "@/lib/db/push";
import { getVapidConfig } from "@/lib/push/web-push";
import {
  pushSubscriptionPayloadSchema,
  unsubscribePushSchema,
} from "@/lib/validations/push";

/** Returns public Web Push configuration status and active device count. */
export async function GET(request: Request): Promise<NextResponse> {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  const vapid = getVapidConfig();
  if (!vapid) {
    return NextResponse.json(
      { configured: false, publicKey: null, subscribedCount: 0 },
      { headers: NO_STORE_HEADERS },
    );
  }

  try {
    const subscriptions = await listPushSubscriptions();
    return NextResponse.json(
      {
        configured: true,
        publicKey: vapid.publicKey,
        subscribedCount: subscriptions.length,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return handleDatabaseRouteError(error);
  }
}

/** Registers or refreshes a browser Web Push subscription in PostgreSQL. */
export async function POST(request: Request): Promise<NextResponse> {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  if (!getVapidConfig()) {
    return NextResponse.json(
      { error: "Web Push is not configured on this server." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const raw: unknown = await request.json();
    const parsed = pushSubscriptionPayloadSchema.parse(raw);

    const record = await upsertPushSubscription({
      endpoint: parsed.endpoint,
      p256dh: parsed.keys.p256dh,
      auth: parsed.keys.auth,
      timezone: parsed.timezone,
    });

    return NextResponse.json(
      { ok: true, id: record.id, timezone: record.timezone },
      { status: 201, headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid push subscription payload." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    return handleDatabaseRouteError(error);
  }
}

/** Unsubscribes a browser Web Push endpoint from PostgreSQL. */
export async function DELETE(request: Request): Promise<NextResponse> {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const raw: unknown = await request.json();
    const parsed = unsubscribePushSchema.parse(raw);
    const removed = await deletePushSubscriptionByEndpoint(parsed.endpoint);
    return NextResponse.json(
      { ok: true, removed },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid unsubscribe payload." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    return handleDatabaseRouteError(error);
  }
}
