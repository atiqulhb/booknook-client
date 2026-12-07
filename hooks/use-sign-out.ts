"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { clearAccessTokenCache } from "@/lib/api/auth-token";
import { authClient } from "@/lib/auth-client";

export function useSignOut() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error("Could not sign you out. Please try again.");
        return;
      }

      clearAccessTokenCache();
      toast.success("Signed out. See you next chapter.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign you out. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return { signOut, pending };
}
