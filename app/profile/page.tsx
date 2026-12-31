import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpenCheckIcon,
  CalendarDaysIcon,
  LibraryBigIcon,
  MailIcon,
  PlusIcon,
  UserRoundIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { requireServerSession } from "@/lib/auth-server";
import { getInitials } from "@/lib/auth-utils";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "My Profile",
  description:
    "View the account details connected to your BookNook shelf, loans, and contributions.",
};

export default async function ProfilePage() {
  const session = await requireServerSession("/profile");
  const { user } = session;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          Your account
        </p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">
          My Profile
        </h1>
        <p className="mt-3 text-muted-foreground">
          The details connected to your BookNook membership.
        </p>
      </header>

      <section
        aria-labelledby="profile-details-heading"
        className="mt-10 rounded-2xl border border-border/70 bg-card p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar className="size-20 shrink-0">
            {user.image ? (
              <AvatarImage
                src={user.image}
                alt=""
                referrerPolicy="no-referrer"
              />
            ) : null}
            <AvatarFallback className="bg-secondary text-xl font-semibold text-secondary-foreground">
              {getInitials(user.name, user.email)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <h2
              id="profile-details-heading"
              className="font-serif text-3xl leading-tight break-words"
            >
              {user.name}
            </h2>
            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <UserRoundIcon className="size-4 shrink-0" aria-hidden="true" />
              BookNook member
            </p>
          </div>
        </div>

        <dl className="mt-8 grid gap-5 border-t border-border/70 pt-6 sm:grid-cols-2">
          <div>
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <UserRoundIcon className="size-4 text-primary" aria-hidden="true" />
              Name
            </dt>
            <dd className="mt-2 text-base font-medium break-words">
              {user.name}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <MailIcon className="size-4 text-primary" aria-hidden="true" />
              Email
            </dt>
            <dd className="mt-2 text-base font-medium break-all">
              {user.email}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <CalendarDaysIcon
                className="size-4 text-primary"
                aria-hidden="true"
              />
              Member since
            </dt>
            <dd className="mt-2 text-base font-medium">
              {formatDate(user.createdAt)}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="profile-actions-heading" className="mt-8">
        <h2 id="profile-actions-heading" className="font-serif text-2xl">
          Your shelf
        </h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild size="lg" className="h-11">
            <Link href="/add-book">
              <PlusIcon className="size-4" aria-hidden="true" />
              Add a book
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11">
            <Link href="/my-books">
              <LibraryBigIcon className="size-4" aria-hidden="true" />
              My Books
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11">
            <Link href="/my-borrows">
              <BookOpenCheckIcon className="size-4" aria-hidden="true" />
              My Borrows
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
