import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TaskryWorkspace } from "@/components/layout/taskry-workspace";
import {
  SESSION_COOKIE_NAME,
  isAppAuthEnabled,
  verifySessionToken,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const authEnabled = isAppAuthEnabled();
  if (authEnabled) {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!verifySessionToken(token)) {
      redirect("/login");
    }
  }

  return <TaskryWorkspace authEnabled={authEnabled} />;
}
