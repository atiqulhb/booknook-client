"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Loader2Icon,
  LogOutIcon,
  MenuIcon,
  UserRoundIcon,
} from "lucide-react";
import { BookNookMark } from "@/components/brand/logo";
import { AccountMenu } from "@/components/layout/account-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSignOut } from "@/hooks/use-sign-out";
import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/lib/auth-utils";
import {
  isActivePath,
  privateNavItems,
  publicNavItems,
} from "@/lib/nav";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

function navLinkClassName(active: boolean) {
  return cn(
    "rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
    "hover:bg-secondary hover:text-secondary-foreground",
    active ? "text-primary" : "text-muted-foreground",
  );
}

function mobileLinkClassName(active: boolean) {
  return cn(
    "flex min-h-11 items-center rounded-md px-3 text-base font-medium transition-colors",
    "hover:bg-secondary hover:text-secondary-foreground",
    active
      ? "bg-secondary text-secondary-foreground"
      : "text-foreground",
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const { signOut, pending: signingOut } = useSignOut();

  const user = session?.user ?? null;
  const navItems = user
    ? [...publicNavItems, ...privateNavItems]
    : publicNavItems;

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md text-foreground focus-visible:outline-2 focus-visible:outline-offset-4"
          aria-label={`${siteConfig.name} home`}
        >
          <BookNookMark className="h-7 w-auto text-primary" />
          <span className="font-serif text-xl tracking-tight">
            {siteConfig.name}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {navItems.map((item) => {
            const active = isActivePath(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={navLinkClassName(active)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />

          {isPending ? (
            <span
              className="size-11 animate-pulse rounded-full bg-muted"
              aria-hidden="true"
            />
          ) : user ? (
            <div className="hidden lg:block">
              <AccountMenu user={user} />
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Button asChild variant="ghost" size="lg" className="h-11 px-4">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="lg" className="h-11 px-5">
                <Link href="/register">Join BookNook</Link>
              </Button>
            </div>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11 text-muted-foreground hover:text-foreground lg:hidden"
                aria-label="Open menu"
              >
                <MenuIcon className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full p-0 sm:max-w-sm">
              <SheetHeader className="border-b border-border/70 px-6 py-5 text-left">
                <SheetTitle className="flex items-center gap-2.5">
                  <BookNookMark className="h-6 w-auto text-primary" />
                  <span className="font-serif text-xl">{siteConfig.name}</span>
                </SheetTitle>
                <SheetDescription>{siteConfig.tagline}</SheetDescription>
              </SheetHeader>

              <nav
                aria-label="Mobile"
                className="flex flex-col gap-1 overflow-y-auto px-4 py-4"
              >
                {publicNavItems.map((item) => {
                  const active = isActivePath(pathname, item.href);

                  return (
                    <SheetClose asChild key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={mobileLinkClassName(active)}
                      >
                        {item.label}
                      </Link>
                    </SheetClose>
                  );
                })}

                {user ? (
                  <>
                    <p className="px-3 pb-1 pt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Your shelf
                    </p>
                    {privateNavItems.map((item) => {
                      const active = isActivePath(pathname, item.href);

                      return (
                        <SheetClose asChild key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={mobileLinkClassName(active)}
                          >
                            {item.label}
                          </Link>
                        </SheetClose>
                      );
                    })}
                  </>
                ) : null}
              </nav>

              <SheetFooter className="border-t border-border/70 px-4 py-4">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 rounded-lg bg-secondary/60 p-3">
                      <Avatar className="size-10">
                        {user.image ? (
                          <AvatarImage
                            src={user.image}
                            alt=""
                            referrerPolicy="no-referrer"
                          />
                        ) : null}
                        <AvatarFallback className="bg-secondary text-sm font-semibold text-secondary-foreground">
                          {getInitials(user.name, user.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <SheetClose asChild>
                      <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="h-11"
                      >
                        <Link href="/profile">
                          <UserRoundIcon className="size-4" aria-hidden="true" />
                          My Profile
                        </Link>
                      </Button>
                    </SheetClose>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="h-11"
                      disabled={signingOut}
                      onClick={() => {
                        setMobileOpen(false);
                        void signOut();
                      }}
                    >
                      {signingOut ? (
                        <Loader2Icon className="size-4 animate-spin" />
                      ) : (
                        <LogOutIcon className="size-4" />
                      )}
                      Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <SheetClose asChild>
                      <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="h-11"
                      >
                        <Link href="/login">Log in</Link>
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button asChild size="lg" className="h-11">
                        <Link href="/register">Join BookNook</Link>
                      </Button>
                    </SheetClose>
                  </>
                )}
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
