"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
} from "lucide-react";
import { toast } from "sonner";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { safeCallbackURL } from "@/lib/auth-utils";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { useHydrated } from "@/hooks/use-hydrated";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const hydrated = useHydrated();
  const registeredToastShown = useRef(false);

  const requestedPath = safeCallbackURL(searchParams.get("callbackURL"));
  const destination =
    requestedPath.startsWith("/login") || requestedPath.startsWith("/register")
      ? "/"
      : requestedPath;
  const registered = searchParams.get("registered") === "1";

  const registerHref =
    destination === "/"
      ? "/register"
      : `/register?callbackURL=${encodeURIComponent(destination)}`;

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (!registered || registeredToastShown.current) {
      return;
    }

    registeredToastShown.current = true;
    toast.success("Account created. Log in to continue.");
  }, [registered]);

  // A valid session should never sit on the login screen, including after a
  // hard reload or an OAuth return.
  useEffect(() => {
    if (session) {
      router.replace(destination);
    }
  }, [session, destination, router]);

  async function onSubmit(values: LoginValues) {
    setPending(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: values.email.trim(),
        password: values.password,
        rememberMe: true,
      });

      if (error) {
        toast.error(
          error.status === 401
            ? "Email or password is incorrect."
            : (error.message ?? "Could not sign you in. Please try again."),
        );
        return;
      }

      toast.success(
        data?.user?.name ? `Welcome back, ${data.user.name}.` : "Welcome back.",
      );
      router.replace(destination);
    } catch {
      toast.error("Could not sign you in. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    className="h-11"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Your password"
                      className="h-11 pr-11"
                      {...field}
                    />
                  </FormControl>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute inset-y-0 right-0 size-11 text-muted-foreground hover:bg-transparent hover:text-foreground"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOffIcon className="size-4" />
                    ) : (
                      <EyeIcon className="size-4" />
                    )}
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end">
            <button
              type="button"
              disabled
              title="Password recovery is not available yet."
              className="cursor-not-allowed text-xs font-medium text-muted-foreground"
            >
              Forgot password?
            </button>
          </div>

          <Button
            type="submit"
            size="lg"
            className="h-11 w-full"
            disabled={!hydrated || pending}
          >
            {pending ? <Loader2Icon className="size-4 animate-spin" /> : null}
            {pending ? "Signing in…" : "Log in"}
          </Button>
        </form>
      </Form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wide">
          <span className="bg-card px-3 text-muted-foreground">or</span>
        </div>
      </div>

      <GoogleButton
        callbackURL={destination}
        label="Continue with Google"
      />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to BookNook?{" "}
        <Link
          href={registerHref}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
