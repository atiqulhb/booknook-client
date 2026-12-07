import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PlusIcon } from "lucide-react";
import { BookCatalog } from "@/components/books/book-catalog";
import { BookGridSkeleton } from "@/components/books/book-grid";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "All Books",
  description:
    "Browse every book on the BookNook shared shelf, search by title or author, and find your next read.",
};

export default function BooksPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            The shared shelf
          </p>
          <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">
            Every book on the shelf
          </h1>
          <p className="mt-3 text-muted-foreground">
            Browse the community library, search by title or author, and find
            your next read.
          </p>
        </header>

        <Button
          asChild
          variant="outline"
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
        <Suspense fallback={<BookGridSkeleton />}>
          <BookCatalog />
        </Suspense>
      </div>
    </div>
  );
}
