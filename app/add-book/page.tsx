import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  ImageIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { AddBookForm } from "@/components/books/add-book-form";
import { requireServerSession } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Add a Book",
  description:
    "Add a book to the BookNook shared shelf, upload a cover, and set how many copies are available to borrow.",
};

export default async function AddBookPage() {
  const session = await requireServerSession("/add-book");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/books"
        className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        All books
      </Link>

      <header className="mt-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          Grow the shelf
        </p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">
          Add a book to BookNook
        </h1>
        <p className="mt-3 text-muted-foreground">
          Share a book from your collection with the community. Clear details
          and a good cover help the next reader find it.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <AddBookForm
          currentUser={{
            name: session.user.name,
            email: session.user.email,
          }}
        />

        <aside className="space-y-6">
          <div className="rounded-xl border border-border/70 bg-card p-5 shadow-sm">
            <h2 className="font-serif text-xl">A shelf people trust</h2>
            <ul className="mt-4 space-y-4 text-sm text-muted-foreground">
              <li className="flex gap-3">
                <BookOpenIcon
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Match the title and author to the edition you own, so readers
                  know exactly what they are borrowing.
                </span>
              </li>
              <li className="flex gap-3">
                <ImageIcon
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Upload a cover photo you have permission to use. BookNook
                  stores covers on ImgBB.
                </span>
              </li>
              <li className="flex gap-3">
                <ShieldCheckIcon
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Set the number of copies you can lend. One copy comes off the
                  shelf each time someone borrows.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-border/70 bg-secondary/40 p-5 text-sm">
            <p className="font-medium">Adding more than one book?</p>
            <p className="mt-1 text-muted-foreground">
              Each book gets its own entry. You can edit or remove yours any
              time from{" "}
              <Link
                href="/my-books"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                My Books
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
