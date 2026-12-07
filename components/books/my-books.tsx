"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangleIcon,
  BookOpenIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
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
import { deleteBook, listBooks } from "@/lib/api/books";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import type { Book } from "@/lib/api/types";
import { bookHref } from "@/lib/books";
import { copyLabel, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type MyBooksProps = {
  currentUserId: string;
};

export function MyBooks({ currentUserId }: MyBooksProps) {
  const router = useRouter();
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const booksQuery = useApiQuery<Book[]>(
    `my-books:${currentUserId}`,
    async (signal) => {
      const token = await getAccessToken();
      return listBooks({ mine: true }, { token, signal });
    },
  );

  async function handleDelete() {
    if (!bookToDelete || deleting) {
      return;
    }

    const target = bookToDelete;
    setDeleting(target._id);

    try {
      const token = await getAccessToken();
      await deleteBook(target._id, token);

      booksQuery.mutate((current) =>
        current.filter((book) => book._id !== target._id),
      );
      setBookToDelete(null);
      toast.success(`Removed “${target.title}”`, {
        description: "It is no longer listed on the shared shelf.",
      });
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Could not remove this book. Please try again."),
      );

      if (isApiError(error) && (error.status === 404 || error.status === 409)) {
        // It was already removed elsewhere, or copies are still on loan.
        setBookToDelete(null);
        booksQuery.reload();
      }

      if (isApiError(error) && error.status === 401) {
        router.refresh();
      }
    } finally {
      setDeleting(null);
    }
  }

  if (booksQuery.status === "loading") {
    return <MyBooksSkeleton />;
  }

  if (booksQuery.status === "error") {
    return (
      <div className="rounded-2xl border border-border/70 bg-card px-6 py-12 text-center shadow-sm">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangleIcon
            className="size-6 text-destructive"
            aria-hidden="true"
          />
        </div>
        <h2 className="mt-4 font-serif text-2xl">Your books could not load</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          {getErrorMessage(
            booksQuery.error,
            "The shelf is not answering right now. Please try again.",
          )}
        </p>
        <Button
          type="button"
          size="lg"
          className="mt-6 h-11"
          onClick={booksQuery.reload}
        >
          <RefreshCwIcon className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  }

  const books = booksQuery.data;
  const totals = books.reduce(
    (acc, book) => {
      acc.copies += book.totalCopies;
      acc.onLoan += book.totalCopies - book.availableCopies;
      return acc;
    },
    { copies: 0, onLoan: 0 },
  );

  if (books.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary">
          <BookOpenIcon className="size-7 text-primary" aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-serif text-2xl">Your shelf is waiting</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          You have not added any books yet. Share one from your collection and
          it will show up here with its availability.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-11">
            <Link href="/add-book">
              <PlusIcon className="size-4" aria-hidden="true" />
              Add your first book
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11">
            <Link href="/books">Browse all books</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <dl className="grid divide-y divide-border/70 rounded-xl border border-border/70 bg-secondary/30 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Titles added
          </dt>
          <dd className="mt-1 font-serif text-3xl">{books.length}</dd>
        </div>
        <div className="p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Copies on your shelf
          </dt>
          <dd className="mt-1 font-serif text-3xl">{totals.copies}</dd>
        </div>
        <div className="p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Copies on loan
          </dt>
          <dd className="mt-1 font-serif text-3xl">{totals.onLoan}</dd>
        </div>
      </dl>

      <ul className="mt-6 space-y-4">
        {books.map((book) => (
          <OwnerBookRow
            key={book._id}
            book={book}
            onDelete={() => setBookToDelete(book)}
          />
        ))}
      </ul>

      <AlertDialog
        open={bookToDelete !== null}
        onOpenChange={(open) => {
          if (!open && deleting === null) {
            setBookToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove “{bookToDelete?.title ?? "this book"}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This takes the book off the shared shelf for everyone. Books with
              active loans cannot be removed until every copy is returned.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting !== null}>
              Keep book
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting !== null}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
            >
              {deleting ? (
                <Loader2Icon
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Trash2Icon className="size-4" aria-hidden="true" />
              )}
              {deleting ? "Removing…" : "Remove book"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function OwnerBookRow({
  book,
  onDelete,
}: {
  book: Book;
  onDelete: () => void;
}) {
  const available = Math.max(0, book.availableCopies);
  const progress =
    book.totalCopies > 0
      ? Math.round((available / book.totalCopies) * 100)
      : 0;

  return (
    <li>
      <article className="flex gap-4 rounded-xl border border-border/70 bg-card p-4 shadow-sm sm:gap-5 sm:p-5">
        <Link
          href={bookHref(book._id)}
          className="w-20 shrink-0 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-24"
        >
          <BookCover
            src={book.imageUrl}
            title={book.title}
            className="aspect-[2/3] w-full rounded-lg border border-border/60"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <Badge
                variant="secondary"
                className="border border-border/60 text-[11px]"
              >
                {book.category}
              </Badge>
              <h2 className="mt-2 font-serif text-xl leading-snug">
                <Link
                  href={bookHref(book._id)}
                  className="rounded-md underline-offset-4 hover:text-primary hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {book.title}
                </Link>
              </h2>
              <p className="truncate text-sm text-muted-foreground">
                by {book.author}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <Button asChild variant="outline" size="sm">
                <Link href={`/my-books/${book._id}/edit`}>
                  <PencilIcon className="size-3.5" aria-hidden="true" />
                  Edit
                </Link>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link href={bookHref(book._id)}>View</Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive"
                onClick={onDelete}
                aria-label={`Delete ${book.title}`}
              >
                <Trash2Icon className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="mt-auto space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
              <span
                className={cn(
                  "font-medium",
                  available > 0 ? "text-foreground" : "text-destructive",
                )}
              >
                {copyLabel(available, book.totalCopies)}
              </span>
              <span className="text-xs text-muted-foreground">
                Added {formatDate(book.createdAt)}
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
              aria-hidden="true"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  available > 0 ? "bg-primary" : "bg-destructive",
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

function MyBooksSkeleton() {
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
              <Skeleton className="mt-auto h-2 w-full" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
