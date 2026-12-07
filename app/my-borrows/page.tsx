import type { Metadata } from "next";
import Link from "next/link";
import { LibraryBigIcon } from "lucide-react";
import { MyBorrows } from "@/components/books/my-borrows";
import { Button } from "@/components/ui/button";
import { requireServerSession } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "My Borrows",
  description:
    "See the books you have borrowed from BookNook, check their due dates, and return copies to the shared shelf.",
};

export default async function MyBorrowsPage() {
  await requireServerSession("/my-borrows");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            On loan
          </p>
          <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">
            Books in your hands
          </h1>
          <p className="mt-3 text-muted-foreground">
            Keep an eye on due dates and return a copy when you are finished so
            the next reader can borrow it.
          </p>
        </header>

        <Button asChild size="lg" variant="outline" className="h-11 self-start sm:self-auto">
          <Link href="/books">
            <LibraryBigIcon className="size-4" aria-hidden="true" />
            Browse the shelf
          </Link>
        </Button>
      </div>

      <div className="mt-10">
        <MyBorrows />
      </div>
    </div>
  );
}
