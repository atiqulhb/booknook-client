"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpenIcon,
  CircleCheckIcon,
  Loader2Icon,
  Undo2Icon,
  UserRoundIcon,
} from "lucide-react";
import { toast } from "sonner";
import { BookCover } from "@/components/books/book-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/use-api-query";
import { getAccessToken } from "@/lib/api/auth-token";
import { borrowBook, listBorrows, returnBorrow } from "@/lib/api/borrows";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import type { Book, Borrow } from "@/lib/api/types";
import { copyLabel, formatDate, formatDueLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

type BookDetailProps = {
  book: Book;
  currentUserId: string;
};

type PendingAction = "borrow" | "return";

export function BookDetail({ book, currentUserId }: BookDetailProps) {
  const router = useRouter();
  const [availableCopies, setAvailableCopies] = useState(book.availableCopies);
  // `undefined` means "no action taken in this tab yet", so the query stays the
  // source of truth until the reader borrows or returns a copy.
  const [localBorrow, setLocalBorrow] = useState<Borrow | null | undefined>(
    undefined,
  );
  const [pending, setPending] = useState<PendingAction | null>(null);

  const borrowsQuery = useApiQuery(`borrows:${currentUserId}`, async (signal) => {
    const token = await getAccessToken();
    return listBorrows(token, signal);
  });

  const queryBorrow =
    borrowsQuery.status === "success"
      ? (borrowsQuery.data.find(
          (item) => item.bookId === book._id && item.status === "active",
        ) ?? null)
      : undefined;
  const borrow = localBorrow === undefined ? queryBorrow : localBorrow;

  const isOwner = book.addedBy.userId === currentUserId;
  const outOfCopies = availableCopies <= 0;
  const progress =
    book.totalCopies > 0
      ? Math.round((availableCopies / book.totalCopies) * 100)
      : 0;

  async function handleBorrow() {
    if (pending) {
      return;
    }

    setPending("borrow");

    try {
      const token = await getAccessToken();
      const result = await borrowBook(book._id, token);

      setAvailableCopies(result.book.availableCopies);
      setLocalBorrow(result.borrow);
      toast.success(`Borrowed “${book.title}”`, {
        description: `Return it by ${formatDate(result.borrow.dueAt)}.`,
      });
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Could not borrow this book. Please try again.",
        ),
      );

      if (isApiError(error) && error.status === 409) {
        // Someone borrowed the last copy, or this reader already has one.
        setLocalBorrow(undefined);
        borrowsQuery.reload();
      }

      if (isApiError(error) && error.status === 401) {
        router.refresh();
      }
    } finally {
      setPending(null);
    }
  }

  async function handleReturn(borrowId: string) {
    if (pending) {
      return;
    }

    setPending("return");

    try {
      const token = await getAccessToken();
      const result = await returnBorrow(borrowId, token);

      setAvailableCopies((current) =>
        result.book
          ? result.book.availableCopies
          : Math.min(current + 1, book.totalCopies),
      );
      setLocalBorrow(null);
      toast.success(`Returned “${book.title}”`, {
        description: "The copy is back on the shelf for the next reader.",
      });
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Could not return this book. Please try again.",
        ),
      );

      if (isApiError(error) && (error.status === 404 || error.status === 409)) {
        setLocalBorrow(undefined);
        borrowsQuery.reload();
      }

      if (isApiError(error) && error.status === 401) {
        router.refresh();
      }
    } finally {
      setPending(null);
    }
  }

  return (
    <article className="grid gap-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
      <div className="mx-auto w-full max-w-[240px] sm:max-w-[280px] md:mx-0 md:max-w-none">
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-md">
          <BookCover
            src={book.imageUrl}
            title={book.title}
            className="aspect-[2/3] w-full"
          />
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground lg:text-left">
          On the shelf since {formatDate(book.createdAt)}
        </p>
      </div>

      <div className="min-w-0">
        <Badge variant="secondary" className="border border-border/60">
          {book.category}
        </Badge>

        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          {book.title}
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">by {book.author}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <UserRoundIcon className="size-4" aria-hidden="true" />
            Added by {book.addedBy.name}
          </span>
        </div>

        <p className="mt-6 max-w-2xl leading-relaxed text-foreground/90">
          {book.description ||
            "No description has been added for this book yet."}
        </p>

        <section
          aria-labelledby="borrow-heading"
          className="mt-8 max-w-2xl rounded-xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Availability
              </p>
              <h2
                id="borrow-heading"
                className="mt-1 font-serif text-2xl leading-snug"
              >
                {borrow
                  ? "You have this copy"
                  : copyLabel(availableCopies, book.totalCopies)}
              </h2>
              <div className="mt-3 flex items-center gap-2.5">
                <div
                  className="h-2 w-40 overflow-hidden rounded-full bg-secondary"
                  aria-hidden="true"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      availableCopies > 0 ? "bg-primary" : "bg-destructive",
                    )}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground">
                  {availableCopies} of {book.totalCopies} on the shelf
                </span>
              </div>
            </div>

            {borrow ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-11"
                onClick={() => void handleReturn(borrow._id)}
                disabled={pending !== null}
              >
                {pending === "return" ? (
                  <Loader2Icon
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Undo2Icon className="size-4" aria-hidden="true" />
                )}
                {pending === "return" ? "Returning…" : "Return this book"}
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                className="h-11"
                onClick={() => void handleBorrow()}
                disabled={pending !== null || outOfCopies}
              >
                {pending === "borrow" ? (
                  <Loader2Icon
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <BookOpenIcon className="size-4" aria-hidden="true" />
                )}
                {outOfCopies
                  ? "No copies available"
                  : pending === "borrow"
                    ? "Borrowing…"
                    : "Borrow this book"}
              </Button>
            )}
          </div>

          {borrow ? (
            <div className="mt-5 flex items-start gap-3 rounded-lg border border-primary/25 bg-primary/5 p-4">
              <CircleCheckIcon
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div className="text-sm">
                <p className="font-medium">{formatDueLabel(borrow.dueAt)}</p>
                <p className="mt-0.5 text-muted-foreground">
                  Due back {formatDate(borrow.dueAt)}.{" "}
                  <Link
                    href="/my-borrows"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Manage in My Borrows
                  </Link>
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              Borrowing takes one copy off the shelf until you return it.{" "}
              {outOfCopies
                ? "Every copy is currently on loan."
                : "You can borrow one copy at a time."}
            </p>
          )}

          {isOwner ? (
            <p className="mt-4 border-t border-border/70 pt-4 text-sm text-muted-foreground">
              You added this book.{" "}
              <Link
                href="/my-books"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Manage it in My Books
              </Link>{" "}
              or{" "}
              <Link
                href={`/my-books/${book._id}/edit`}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                edit its details
              </Link>
              .
            </p>
          ) : null}
        </section>
      </div>
    </article>
  );
}
