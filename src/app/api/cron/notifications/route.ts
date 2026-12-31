import { NextResponse } from "next/server";
import { isOptionalBearerAuthorized } from "@/lib/db/api-auth";
import {
  NO_STORE_HEADERS,
  handleDatabaseRouteError,
} from "@/lib/db/api-errors";
import { readTaskryDocument } from "@/lib/db/postgres";
import {
  listPushSubscriptions,
  listSentPushAlertKeys,
  markPushAlertKeysSent,
} from "@/lib/db/push";
import {
  isWebPushConfigured,
  sendWebPushNotification,
} from "@/lib/push/web-push";
import {
  evaluateDailyDigestNotification,
  evaluateTaskDeadlineNotifications,
  toTimeZoneWallClockDate,
  type TaskNotificationItem,
} from "@/lib/utils/notifications";

function isAuthorized(request: Request): boolean {
  const expectedSecret =
    process.env.CRON_SECRET?.trim() || process.env.KEEPALIVE_SECRET?.trim();
  return isOptionalBearerAuthorized(request, expectedSecret);
}

async function runNotificationDispatch(
  request: Request,
): Promise<NextResponse> {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  if (!isWebPushConfigured()) {
    return NextResponse.json(
      { ok: true, configured: false, subscriptions: 0, sent: 0 },
      { headers: NO_STORE_HEADERS },
    );
  }

  try {
    const [{ document }, subscriptions, sentKeys] = await Promise.all([
      readTaskryDocument(),
      listPushSubscriptions(),
      listSentPushAlertKeys(),
    ]);

    if (subscriptions.length === 0) {
      return NextResponse.json(
        { ok: true, configured: true, subscriptions: 0, sent: 0, failed: 0, removed: 0 },
        { headers: NO_STORE_HEADERS },
      );
    }

    const utcNow = new Date();
    const { settings, tasks } = document;
    const newlySentKeys: string[] = [];
    let sent = 0;
    let failed = 0;
    let removed = 0;

    for (const sub of subscriptions) {
      const localNow = toTimeZoneWallClockDate(utcNow, sub.timezone);
      const alerts: TaskNotificationItem[] = [];

      if (settings.notificationsEnabled) {
        alerts.push(
          ...evaluateTaskDeadlineNotifications(
            tasks,
            localNow,
            settings.deadlineReminderMinutes,
            settings.timeFormat,
          ),
        );
      }

      if (settings.dailyDigestEnabled) {
        const digest = evaluateDailyDigestNotification(
          tasks,
          localNow,
          settings.dailyDigestTime,
        );
        if (digest) {
          alerts.push(digest);
        }
      }

      for (const alert of alerts) {
        const dedupeKey = `${sub.id}:${alert.key}`;
        if (sentKeys.has(dedupeKey)) continue;

        const outcome = await sendWebPushNotification(sub, {
          title: alert.title,
          body: alert.body,
          tag: alert.tag,
          url: "/",
        });

        if (outcome === "sent") {
          sent += 1;
          sentKeys.add(dedupeKey);
          newlySentKeys.push(dedupeKey);
        } else if (outcome === "removed") {
          removed += 1;
          break;
        } else {
          failed += 1;
        }
      }
    }

    if (newlySentKeys.length > 0) {
      await markPushAlertKeysSent(newlySentKeys);
    }

    return NextResponse.json(
      {
        ok: true,
        configured: true,
        subscriptions: subscriptions.length,
        sent,
        failed,
        removed,
        checkedAt: utcNow.toISOString(),
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    return handleDatabaseRouteError(error);
  }
}

/** Scheduled endpoint invoked by cron (e.g. GitHub Actions) to send due Web Push alerts. */
export async function POST(request: Request): Promise<NextResponse> {
  return runNotificationDispatch(request);
}

/** Also supports GET for simple uptime/cron triggers that issue GET requests. */
export async function GET(request: Request): Promise<NextResponse> {
  return runNotificationDispatch(request);
}
