import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TaskryWorkspace } from "@/components/layout/taskry-workspace";
import {
  SESSION_COOKIE_NAME,
  isAppAuthEnabled,
  verifySessionToken,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

/**
 * Shared App Router layout for authenticated workspace routes
 * (`/`, `/notes`, `/canvas`, `/quiz`, `/settings`).
 * Keeping TaskryWorkspace mounted here preserves sync state and Pomodoro timer across navigation.
 */
export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authEnabled = isAppAuthEnabled();
  if (authEnabled) {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!verifySessionToken(token)) {
      redirect("/login");
    }
  }

  return (
    <>
      <TaskryWorkspace authEnabled={authEnabled} />
      {children}
    </>
  );
}
