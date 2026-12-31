import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "lucide-react";
import { BookForm } from "@/components/books/book-form";
import { Button } from "@/components/ui/button";
import { getBook } from "@/lib/api/books";
import { requireServerSession } from "@/lib/auth-server";
import { bookHref } from "@/lib/books";
import { copyLabel, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Edit Book",
  description:
    "Update the details, cover, or available copies for a book you added to the BookNook shared shelf.",
};

type EditBookPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditBookPage({ params }: EditBookPageProps) {
  const { id } = await params;
  const session = await requireServerSession(`/my-books/${id}/edit`);

  const book = await getBook(id).catch(() => null);

  if (!book) {
    notFound();
  }

  if (book.addedBy.userId !== session.user.id) {
    redirect(bookHref(book._id));
  }

  const onLoan = book.totalCopies - book.availableCopies;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/my-books"
        className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        My Books
      </Link>

      <header className="mt-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          Keep it accurate
        </p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">
          Edit “{book.title}”
        </h1>
        <p className="mt-3 text-muted-foreground">
          Fix a typo, refresh the cover, or adjust how many copies are available
          to borrow. Readers see the update right away.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <BookForm
          book={book}
          currentUser={{
            name: session.user.name,
            email: session.user.email,
          }}
        />

        <aside className="space-y-6">
          <div className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
            <h2 className="font-serif text-xl">This copy today</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Availability</dt>
                <dd className="font-medium">
                  {copyLabel(book.availableCopies, book.totalCopies)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">On loan</dt>
                <dd className="font-medium">{onLoan}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Added</dt>
                <dd className="font-medium">{formatDate(book.createdAt)}</dd>
              </div>
            </dl>

            <Button asChild variant="outline" className="mt-5 h-10 w-full">
              <Link href={bookHref(book._id)}>
                <BookOpenIcon className="size-4" aria-hidden="true" />
                View book page
              </Link>
            </Button>
          </div>

          <div className="rounded-xl border border-border/70 bg-secondary/40 p-5 text-sm">
            <h2 className="flex items-center gap-2 font-medium">
              <ShieldCheckIcon
                className="size-4 text-primary"
                aria-hidden="true"
              />
              Safe to edit
            </h2>
            <ul className="mt-3 space-y-3 text-muted-foreground">
              <li className="flex gap-2.5">
                <UsersIcon
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  {onLoan > 0
                    ? `${onLoan} ${onLoan === 1 ? "copy is" : "copies are"} out on loan. The total cannot drop below ${onLoan} until they are returned.`
                    : "No copies are on loan right now, so you can adjust the total freely."}
                </span>
              </li>
              <li>
                Only you, as the reader who added this book, can change these
                details.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
