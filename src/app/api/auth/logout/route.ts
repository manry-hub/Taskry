import { NextResponse } from "next/server";
import { buildSessionCookieOptions } from "@/lib/auth/session";
import { NO_STORE_HEADERS } from "@/lib/db/api-errors";

/** Clears the HttpOnly session cookie to sign the user out. */
export async function POST(): Promise<NextResponse> {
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
