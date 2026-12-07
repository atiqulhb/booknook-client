"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangleIcon,
  BookOpenIcon,
  CalendarClockIcon,
  Loader2Icon,
  RefreshCwIcon,
  RotateCcwIcon,
} from "lucide-react";
import { toast } from "sonner";
import { BookCover } from "@/components/books/book-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/use-api-query";
import { getAccessToken } from "@/lib/api/auth-token";
import { listBorrows, returnBorrow } from "@/lib/api/borrows";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import type { BorrowWithBook } from "@/lib/api/types";
import { bookHref } from "@/lib/books";
import { daysUntil, formatDate, formatDueLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

function dueTone(dueAt: string) {
  const days = daysUntil(dueAt);

  if (days === null) {
    return "neutral" as const;
  }

  if (days < 0) {
    return "overdue" as const;
  }

  if (days <= 2) {
    return "soon" as const;
  }

  return "neutral" as const;
}

function sortByDueDate(borrows: BorrowWithBook[]) {
  return [...borrows].sort(
    (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime(),
  );
}

export function MyBorrows() {
  const router = useRouter();
  const [returningId, setReturningId] = useState<string | null>(null);

  const borrowsQuery = useApiQuery<BorrowWithBook[]>("my-borrows", async (signal) => {
    const token = await getAccessToken();
    const borrows = await listBorrows(token, signal);
    return sortByDueDate(borrows);
  });

  async function handleReturn(borrow: BorrowWithBook) {
    if (returningId) {
      return;
    }

    setReturningId(borrow._id);
    const title = borrow.book?.title ?? "this book";

    try {
      const token = await getAccessToken();
      await returnBorrow(borrow._id, token);

      borrowsQuery.mutate((current) =>
        current.filter((item) => item._id !== borrow._id),
      );
      toast.success(`Returned “${title}”`, {
        description: "The copy is back on the shelf for the next reader.",
      });
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Could not return this book. Please try again."),
      );

      if (isApiError(error) && (error.status === 404 || error.status === 409)) {
        // Already returned in another tab, or the record moved on.
        borrowsQuery.reload();
      }

      if (isApiError(error) && error.status === 401) {
        router.refresh();
      }
    } finally {
      setReturningId(null);
    }
  }

  if (borrowsQuery.status === "loading") {
    return <MyBorrowsSkeleton />;
  }

  if (borrowsQuery.status === "error") {
    return (
      <div className="rounded-2xl border border-border/70 bg-card px-6 py-12 text-center shadow-sm">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangleIcon
            className="size-6 text-destructive"
            aria-hidden="true"
          />
        </div>
        <h2 className="mt-4 font-serif text-2xl">Your loans could not load</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          {getErrorMessage(
            borrowsQuery.error,
            "The shelf is not answering right now. Please try again.",
          )}
        </p>
        <Button
          type="button"
          size="lg"
          className="mt-6 h-11"
          onClick={borrowsQuery.reload}
        >
          <RefreshCwIcon className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  const borrows = borrowsQuery.data;

  if (borrows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary">
          <BookOpenIcon className="size-7 text-primary" aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-serif text-2xl">Nothing out on loan</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Books you borrow will appear here with their due dates, so you always
          know what to bring back next.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-11">
            <Link href="/books">Browse the shelf</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11">
            <Link href="/my-books">See your books</Link>
          </Button>
        </div>
      </div>
    );
  }

  const overdue = borrows.filter((borrow) => {
    const days = daysUntil(borrow.dueAt);
    return days !== null && days < 0;
  }).length;

  const dueSoon = borrows.filter((borrow) => {
    const days = daysUntil(borrow.dueAt);
    return days !== null && days >= 0 && days <= 2;
  }).length;

  return (
    <div>
      <dl className="grid divide-y divide-border/70 rounded-xl border border-border/70 bg-secondary/30 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Books on loan
          </dt>
          <dd className="mt-1 font-serif text-3xl">{borrows.length}</dd>
        </div>
        <div className="p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Due in the next 2 days
          </dt>
          <dd className="mt-1 font-serif text-3xl">{dueSoon}</dd>
        </div>
        <div className="p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Overdue
          </dt>
          <dd
            className={cn(
              "mt-1 font-serif text-3xl",
              overdue > 0 ? "text-destructive" : undefined,
            )}
          >
            {overdue}
          </dd>
        </div>
      </dl>

      <ul className="mt-6 space-y-4">
        {borrows.map((borrow) => (
          <BorrowRow
            key={borrow._id}
            borrow={borrow}
            returning={returningId === borrow._id}
            disabled={returningId !== null}
            onReturn={() => void handleReturn(borrow)}
          />
        ))}
      </ul>
    </div>
  );
}

function BorrowRow({
  borrow,
  returning,
  disabled,
  onReturn,
}: {
  borrow: BorrowWithBook;
  returning: boolean;
  disabled: boolean;
  onReturn: () => void;
}) {
  const book = borrow.book;
  const tone = dueTone(borrow.dueAt);
  const title = book?.title ?? "Book no longer listed";

  return (
    <li>
      <article className="flex flex-col gap-4 rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:gap-5 sm:p-5">
        <Link
          href={book ? bookHref(book._id) : "/books"}
          className="w-20 shrink-0 self-start rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-24"
          tabIndex={book ? undefined : -1}
        >
          <BookCover
            src={book?.imageUrl ?? ""}
            title={title}
            className="aspect-[2/3] w-full rounded-lg border border-border/60"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <Badge
                variant="secondary"
                className="border border-border/60 text-[11px]"
              >
                {book?.category ?? "Removed"}
              </Badge>
              <h2 className="mt-2 font-serif text-xl leading-snug">
                {book ? (
                  <Link
                    href={bookHref(book._id)}
                    className="rounded-md underline-offset-4 hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {book.title}
                  </Link>
                ) : (
                  title
                )}
              </h2>
              <p className="truncate text-sm text-muted-foreground">
                {book ? `by ${book.author}` : "This title is no longer listed."}
              </p>
            </div>

            <Badge
              variant={tone === "overdue" ? "destructive" : "outline"}
              className={cn(
                "gap-1.5",
                tone === "soon" &&
                  "border-primary/40 bg-primary/10 text-primary",
              )}
            >
              {tone === "overdue" ? (
                <AlertTriangleIcon className="size-3" aria-hidden="true" />
              ) : (
                <CalendarClockIcon className="size-3" aria-hidden="true" />
              )}
              {formatDueLabel(borrow.dueAt)}
            </Badge>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
            <p className="text-xs text-muted-foreground">
              Borrowed {formatDate(borrow.borrowedAt)} · Due{" "}
              {formatDate(borrow.dueAt)}
            </p>

            <div className="flex items-center gap-2">
              {book ? (
                <Button asChild variant="ghost" size="sm">
                  <Link href={bookHref(book._id)}>View book</Link>
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                disabled={disabled}
                onClick={onReturn}
              >
                {returning ? (
                  <Loader2Icon
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RotateCcwIcon className="size-3.5" aria-hidden="true" />
                )}
                {returning ? "Returning…" : "Return"}
              </Button>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

function MyBorrowsSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-[108px] w-full rounded-xl" />
      <ul className="mt-6 space-y-4">
        {[0, 1, 2].map((index) => (
          <li
            key={index}
            className="flex gap-4 rounded-xl border border-border/70 bg-card p-4 sm:gap-5 sm:p-5"
          >
            <Skeleton className="aspect-[2/3] w-20 shrink-0 rounded-lg sm:w-24" />
            <div className="flex flex-1 flex-col gap-3 pt-1">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="mt-auto h-8 w-24 self-end" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
