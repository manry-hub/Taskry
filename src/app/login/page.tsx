import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import {
  SESSION_COOKIE_NAME,
  isAppAuthEnabled,
  verifySessionToken,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!isAppAuthEnabled()) {
    redirect("/");
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (verifySessionToken(token)) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <LoginForm />
    </main>
  );
}
