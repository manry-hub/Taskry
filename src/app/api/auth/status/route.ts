import { NextResponse } from "next/server";
import { isAppAuthEnabled, isRequestAuthenticated } from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

/** Reports whether app authentication is enabled and whether the current session is valid. */
export async function GET(request: Request): Promise<NextResponse> {
  const authEnabled = isAppAuthEnabled();
  const authenticated = authEnabled ? isRequestAuthenticated(request) : true;
  return NextResponse.json(
    { authEnabled, authenticated },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
