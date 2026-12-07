import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Resolve the Better Auth session on the server so protected routes survive a
 * hard reload without a client-side redirect race.
 */
export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireServerSession(returnTo: string) {
  const session = await getServerSession();

  if (!session) {
    redirect(`/login?callbackURL=${encodeURIComponent(returnTo)}`);
  }

  return session;
}
