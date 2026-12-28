import { NextResponse } from "next/server";
import { checkAppAuth } from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";
import { handleShareRouteError } from "@/lib/db/share-route-errors";
import { revokeShareById } from "@/lib/db/shares";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** Revokes an active public share link by its record ID. */
export async function DELETE(request: Request, context: RouteContext) {
  const unauthorized = checkAppAuth(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    await revokeShareById(id);
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    return handleShareRouteError(error);
  }
}
