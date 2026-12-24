import { redirect } from "next/navigation";
import { TaskryWorkspace } from "@/components/layout/taskry-workspace";
import { hasValidServerSession } from "@/lib/auth/server-session";
import { isAppAuthEnabled } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

/**
 * Shared App Router layout for authenticated workspace routes
 * (`/`, `/notes`, `/notes/[id]`, `/canvas`, `/canvas/[id]`, `/quiz`, `/settings`).
 * Keeping TaskryWorkspace mounted here preserves sync state and Pomodoro timer across navigation.
 */
export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authEnabled = isAppAuthEnabled();
  if (authEnabled && !(await hasValidServerSession())) {
    redirect("/login");
  }

  return (
    <>
      <TaskryWorkspace authEnabled={authEnabled} />
      {children}
    </>
  );
}
