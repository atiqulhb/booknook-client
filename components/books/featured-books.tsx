"use client";

import Link from "next/link";
import { ArrowRightIcon, BookOpenIcon, RefreshCwIcon } from "lucide-react";
import { A11y, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { BookCard } from "@/components/books/book-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api-query";
import { listBooks } from "@/lib/api/books";
import { getErrorMessage } from "@/lib/api/errors";
import type { Book } from "@/lib/api/types";

export function FeaturedBooks() {
  const booksQuery = useApiQuery<Book[]>("home-featured", (signal) =>
    listBooks({ limit: 8 }, { signal }),
  );

  return (
    <section
      aria-labelledby="featured-books-heading"
      className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Fresh on the shelf
          </p>
          <h2
            id="featured-books-heading"
            className="mt-2 font-serif text-3xl tracking-tight sm:text-4xl"
          >
            Recently shared by readers
          </h2>
          <p className="mt-2 text-muted-foreground">
            A rotating look at the newest additions to the community shelf.
          </p>
        </div>

        <Button asChild variant="ghost" className="h-10">
          <Link href="/books">
            Browse all books
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        {booksQuery.status === "loading" ? (
          <FeaturedSkeleton />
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
          <Swiper
            modules={[Navigation, A11y]}
            navigation
            spaceBetween={16}
            slidesPerView={2}
            breakpoints={{
              640: { slidesPerView: 3, spaceBetween: 20 },
              1024: { slidesPerView: 4, spaceBetween: 24 },
            }}
            a11y={{
              prevSlideMessage: "Previous books",
              nextSlideMessage: "More books",
            }}
            className="featured-swiper !pb-1"
          >
            {booksQuery.data.map((book) => (
              <SwiperSlide key={book._id} className="h-auto">
                <BookCard book={book} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
}

function FeaturedSkeleton() {
  return (
    <ul
      className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6"
      aria-hidden="true"
    >
      {Array.from({ length: 4 }, (_, index) => (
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
