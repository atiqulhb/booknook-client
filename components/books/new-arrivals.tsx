"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenIcon,
  RefreshCwIcon,
} from "lucide-react";
import { BookCard } from "@/components/books/book-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api-query";
import { listBooks } from "@/lib/api/books";
import { getErrorMessage } from "@/lib/api/errors";
import type { Book } from "@/lib/api/types";

export function NewArrivals() {
  const booksQuery = useApiQuery<Book[]>("home-new-arrivals", (signal) =>
    listBooks({ limit: 6 }, { signal }),
  );

  return (
    <section
      aria-labelledby="new-arrivals-heading"
      className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          New arrivals
        </p>
        <h2
          id="new-arrivals-heading"
          className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl"
        >
          Recently shared by readers
        </h2>
        <p className="mt-2 text-muted-foreground">
          The newest additions to the community shelf, ready to be borrowed.
        </p>
      </div>

      <div className="mt-8">
        {booksQuery.status === "loading" ? (
          <NewArrivalsSkeleton />
        ) : booksQuery.status === "error" ? (
          <div className="rounded-xl border border-border/70 bg-card px-5 py-8 text-center shadow-sm">
            <p className="text-sm text-muted-foreground">
              {getErrorMessage(
                booksQuery.error,
                "The shelf is taking a moment to answer.",
              )}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 h-10"
              onClick={booksQuery.reload}
            >
              <RefreshCwIcon className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : booksQuery.data.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
            <BookOpenIcon className="size-8 text-primary" aria-hidden="true" />
            <p className="font-serif text-xl">The shelf is waiting for its first book</p>
            <Button asChild className="mt-1 h-10">
              <Link href="/add-book">Add a book</Link>
            </Button>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:gap-x-6">
            {booksQuery.data.map((book) => (
              <li key={book._id} className="h-full">
                <BookCard book={book} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-10 flex justify-center">
        <Button asChild variant="outline" size="lg" className="h-11 px-6">
          <Link href="/books">
            See all books
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

function NewArrivalsSkeleton() {
  return (
    <ul
      className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:gap-x-6"
      aria-hidden="true"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <li key={index} className="flex flex-col gap-3">
          <Skeleton className="aspect-[2/3] w-full rounded-xl" />
          <div className="flex flex-col gap-2 px-0.5">
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        </li>
      ))}
    </ul>
  );
}
