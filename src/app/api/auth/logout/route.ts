import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  isSameOriginRequest,
} from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

/** Clears the HttpOnly session cookie to sign the user out. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Forbidden: cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }
  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: NO_STORE_HEADERS },
  );
  response.cookies.set({
    ...buildSessionCookieOptions(0),
    value: "",
  });
  return response;
}
