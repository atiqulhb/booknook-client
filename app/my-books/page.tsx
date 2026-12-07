import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { MyBooks } from "@/components/books/my-books";
import { Button } from "@/components/ui/button";
import { requireServerSession } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "My Books",
  description:
    "Manage the books you have added to the BookNook shared shelf, check available copies, and remove titles.",
};

export default async function MyBooksPage() {
  const session = await requireServerSession("/my-books");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Your shelf
          </p>
          <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">
            Books you added
          </h1>
          <p className="mt-3 text-muted-foreground">
            Track how many copies are on the shelf, keep details accurate, and
            retire titles that have left your collection.
          </p>
        </header>

        <Button
          asChild
          size="lg"
          className="h-11 self-start sm:self-auto"
        >
          <Link href="/add-book">
            <PlusIcon className="size-4" aria-hidden="true" />
            Add a book
          </Link>
        </Button>
      </div>

      <div className="mt-10">
        <MyBooks currentUserId={session.user.id} />
      </div>
    </div>
  );
}
