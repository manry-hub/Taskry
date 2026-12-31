import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { checkAppAuth } from "@/lib/auth/session";
import {
  NO_STORE_HEADERS,
  handleDatabaseRouteError,
} from "@/lib/db/api-errors";
import { listPushSubscriptions } from "@/lib/db/push";
import {
  isWebPushConfigured,
  sendWebPushNotification,
} from "@/lib/push/web-push";
import { testPushSchema } from "@/lib/validations/push";

/** Sends a test Web Push notification to the current device endpoint or all subscribed devices. */
export async function POST(request: Request): Promise<NextResponse> {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  if (!isWebPushConfigured()) {
    return NextResponse.json(
      { error: "Web Push is not configured on this server." },
      { status: 503, headers: NO_STORE_HEADERS },
    );
  }

  try {
    const text = await request.text();
    const parsed = text.trim()
      ? testPushSchema.parse(JSON.parse(text))
      : undefined;

    const allSubscriptions = await listPushSubscriptions();
    const targets = parsed?.endpoint
      ? allSubscriptions.filter((s) => s.endpoint === parsed.endpoint)
      : allSubscriptions;

    let sent = 0;
    let failed = 0;
    let removed = 0;

    for (const sub of targets) {
      const outcome = await sendWebPushNotification(sub, {
        title: "Taskry Web Push test",
        body: "Background deadline and morning summary notifications are active.",
        tag: "taskry-web-push-test",
        url: "/",
      });
      if (outcome === "sent") sent += 1;
      else if (outcome === "removed") removed += 1;
      else failed += 1;
    }

    return NextResponse.json(
      { ok: true, targeted: targets.length, sent, failed, removed },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid test push request payload." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    return handleDatabaseRouteError(error);
  }
}
