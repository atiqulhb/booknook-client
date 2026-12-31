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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

function borrowTitle(borrow: BorrowWithBook) {
  return borrow.book?.title ?? borrow.bookTitleSnapshot ?? "Book no longer listed";
}

function borrowCover(borrow: BorrowWithBook) {
  return borrow.book?.imageUrl ?? borrow.bookImageSnapshot ?? "";
}

export function MyBorrows() {
  const router = useRouter();
  const [returningId, setReturningId] = useState<string | null>(null);
  const [borrowToReturn, setBorrowToReturn] = useState<BorrowWithBook | null>(
    null,
  );

  const borrowsQuery = useApiQuery<BorrowWithBook[]>(
    "my-borrows",
    async (signal) => {
      const token = await getAccessToken();
      const borrows = await listBorrows(token, signal);
      return sortByDueDate(borrows);
    },
  );

  async function handleReturn() {
    if (!borrowToReturn || returningId) {
      return;
    }

    const borrow = borrowToReturn;
    const title = borrowTitle(borrow);
    setReturningId(borrow._id);

    try {
      const token = await getAccessToken();
      await returnBorrow(borrow._id, token);

      borrowsQuery.mutate((current) =>
        current.filter((item) => item._id !== borrow._id),
      );
      setBorrowToReturn(null);
      toast.success(`Returned “${title}”`, {
        description: "The copy is back on the shelf for the next reader.",
      });
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Could not return this book. Please try again."),
      );

      if (isApiError(error) && (error.status === 404 || error.status === 409)) {
        // Already returned in another tab, or the record moved on.
        setBorrowToReturn(null);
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

  const targetTitle = borrowToReturn ? borrowTitle(borrowToReturn) : "this book";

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

      <div className="mt-6 hidden overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">
              Books you currently have on loan
            </caption>
            <thead className="border-b border-border/70 bg-secondary/40 text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Image
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Title
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Borrow Date
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Return Date
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-right font-semibold"
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {borrows.map((borrow) => {
                const title = borrowTitle(borrow);
                const tone = dueTone(borrow.dueAt);
                const book = borrow.book;

                return (
                  <tr key={borrow._id} className="align-middle">
                    <td className="px-4 py-4">
                      {book ? (
                        <Link
                          href={bookHref(book._id)}
                          className="block w-12 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                          <BookCover
                            src={borrowCover(borrow)}
                            title={title}
                            className="aspect-[2/3] w-12 rounded-md border border-border/60"
                          />
                        </Link>
                      ) : (
                        <BookCover
                          src={borrowCover(borrow)}
                          title={title}
                          className="aspect-[2/3] w-12 rounded-md border border-border/60"
                        />
                      )}
                    </td>
                    <td className="max-w-xs px-4 py-4">
                      {book ? (
                        <Link
                          href={bookHref(book._id)}
                          className="rounded-md font-medium underline-offset-4 hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                        >
                          {title}
                        </Link>
                      ) : (
                        <span className="font-medium">{title}</span>
                      )}
                      <p className="mt-1 text-xs text-muted-foreground">
                        {book ? `by ${book.author}` : "This title is no longer listed."}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                      <time dateTime={borrow.borrowedAt}>
                        {formatDate(borrow.borrowedAt)}
                      </time>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <time dateTime={borrow.dueAt} className="font-medium">
                        {formatDate(borrow.dueAt)}
                      </time>
                      <p
                        className={cn(
                          "mt-1 text-xs",
                          tone === "overdue"
                            ? "font-medium text-destructive"
                            : tone === "soon"
                              ? "font-medium text-primary"
                              : "text-muted-foreground",
                        )}
                      >
                        {formatDueLabel(borrow.dueAt)}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <Button
                        type="button"
                        size="sm"
                        disabled={returningId !== null}
                        onClick={() => setBorrowToReturn(borrow)}
                      >
                        {returningId === borrow._id ? (
                          <Loader2Icon
                            className="size-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <RotateCcwIcon
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        )}
                        {returningId === borrow._id
                          ? "Returning…"
                          : "Return Book"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ul className="mt-6 space-y-4 lg:hidden">
        {borrows.map((borrow) => (
          <li key={borrow._id}>
            <article className="flex flex-col gap-4 rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
              <div className="flex gap-4">
                {borrow.book ? (
                  <Link
                    href={bookHref(borrow.book._id)}
                    className="w-20 shrink-0 self-start rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <BookCover
                      src={borrowCover(borrow)}
                      title={borrowTitle(borrow)}
                      className="aspect-[2/3] w-full rounded-lg border border-border/60"
                    />
                  </Link>
                ) : (
                  <div className="w-20 shrink-0 self-start">
                    <BookCover
                      src={borrowCover(borrow)}
                      title={borrowTitle(borrow)}
                      className="aspect-[2/3] w-full rounded-lg border border-border/60"
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <Badge
                    variant="secondary"
                    className="border border-border/60 text-[11px]"
                  >
                    {borrow.book?.category ?? "Removed"}
                  </Badge>
                  <h2 className="mt-2 font-serif text-xl leading-snug">
                    {borrow.book ? (
                      <Link
                        href={bookHref(borrow.book._id)}
                        className="rounded-md underline-offset-4 hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                      >
                        {borrowTitle(borrow)}
                      </Link>
                    ) : (
                      borrowTitle(borrow)
                    )}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {borrow.book
                      ? `by ${borrow.book.author}`
                      : "This title is no longer listed."}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 rounded-lg bg-secondary/40 p-3 text-sm">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Borrow Date
                  </dt>
                  <dd className="mt-1 font-medium">
                    <time dateTime={borrow.borrowedAt}>
                      {formatDate(borrow.borrowedAt)}
                    </time>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    Return Date
                  </dt>
                  <dd className="mt-1 font-medium">
                    <time dateTime={borrow.dueAt}>
                      {formatDate(borrow.dueAt)}
                    </time>
                  </dd>
                  <dd
                    className={cn(
                      "mt-1 flex items-center gap-1 text-xs",
                      dueTone(borrow.dueAt) === "overdue"
                        ? "font-medium text-destructive"
                        : dueTone(borrow.dueAt) === "soon"
                          ? "font-medium text-primary"
                          : "text-muted-foreground",
                    )}
                  >
                    {dueTone(borrow.dueAt) === "overdue" ? (
                      <AlertTriangleIcon
                        className="size-3"
                        aria-hidden="true"
                      />
                    ) : (
                      <CalendarClockIcon
                        className="size-3"
                        aria-hidden="true"
                      />
                    )}
                    {formatDueLabel(borrow.dueAt)}
                  </dd>
                </div>
              </dl>

              <Button
                type="button"
                className="h-10 w-full"
                disabled={returningId !== null}
                onClick={() => setBorrowToReturn(borrow)}
              >
                {returningId === borrow._id ? (
                  <Loader2Icon
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RotateCcwIcon className="size-4" aria-hidden="true" />
                )}
                {returningId === borrow._id ? "Returning…" : "Return Book"}
              </Button>
            </article>
          </li>
        ))}
      </ul>

      <AlertDialog
        open={borrowToReturn !== null}
        onOpenChange={(open) => {
          if (!open && returningId === null) {
            setBorrowToReturn(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Return “{targetTitle}”?</AlertDialogTitle>
            <AlertDialogDescription>
              The copy goes back on the shelf for the next reader, and this
              loan is removed from your active borrows.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={returningId !== null}>
              Keep it longer
            </AlertDialogCancel>
            <AlertDialogAction
              variant="default"
              disabled={returningId !== null}
              onClick={(event) => {
                event.preventDefault();
                void handleReturn();
              }}
            >
              {returningId !== null ? (
                <Loader2Icon
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <RotateCcwIcon className="size-4" aria-hidden="true" />
              )}
              {returningId !== null ? "Returning…" : "Return Book"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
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
