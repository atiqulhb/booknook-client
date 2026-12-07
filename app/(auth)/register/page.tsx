import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFormSkeleton } from "@/components/auth/auth-form-skeleton";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Join BookNook to borrow from the shared shelf and add your own books for other readers.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Join the shelf"
      description="Create an account to borrow books, share your favorites, and track what you are reading."
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
