import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  isAppAuthEnabled,
  verifySessionToken,
} from "@/lib/auth/session";

/** Checks whether the current Server Component request holds a valid session cookie. */
export async function hasValidServerSession(): Promise<boolean> {
  if (!isAppAuthEnabled()) return true;
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
