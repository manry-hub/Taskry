import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { hasValidServerSession } from "@/lib/auth/server-session";
import { isAppAuthEnabled } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!isAppAuthEnabled() || (await hasValidServerSession())) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <LoginForm />
    </main>
  );
}
