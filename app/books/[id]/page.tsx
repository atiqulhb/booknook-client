import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { BookDetail } from "@/components/books/book-detail";
import { Button } from "@/components/ui/button";
import { getBook } from "@/lib/api/books";
import { isApiError } from "@/lib/api/errors";
import type { Book } from "@/lib/api/types";
import { requireServerSession } from "@/lib/auth-server";
import { isBookId } from "@/lib/books";

type BookLoad =
  | { status: "ok"; book: Book }
  | { status: "missing" }
  | { status: "unavailable" };

/**
 * Fetched on the server so a hard reload renders the book immediately and so
 * bad ids can render the branded not-found page. `cache` keeps the metadata
 * pass and the page pass on a single request.
 */
const loadBook = cache(async (id: string): Promise<BookLoad> => {
  if (!isBookId(id)) {
    return { status: "missing" };
  }

  try {
    return { status: "ok", book: await getBook(id) };
  } catch (error) {
    if (isApiError(error) && (error.status === 400 || error.status === 404)) {
      return { status: "missing" };
    }

    return { status: "unavailable" };
  }
});

export async function generateMetadata(
  props: PageProps<"/books/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  const loaded = await loadBook(id);

  if (loaded.status === "ok") {
    return {
      title: loaded.book.title,
      description: `${loaded.book.title} by ${loaded.book.author} — ${loaded.book.category} on the BookNook shared shelf.`,
    };
  }

  return {
    title: loaded.status === "missing" ? "Book not found" : "Book details",
  };
}

export default async function BookDetailsPage(
  props: PageProps<"/books/[id]">,
) {
  const { id } = await props.params;
  const session = await requireServerSession(`/books/${id}`);
  const loaded = await loadBook(id);

  if (loaded.status === "missing") {
    notFound();
  }

  if (loaded.status === "unavailable") {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-20 text-center sm:px-6 lg:py-28">
        <h1 className="font-serif text-3xl sm:text-4xl">
          This book could not load
        </h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          The shelf is not answering right now. Check that the BookNook API is
          running, then try again.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-11">
            <a href={`/books/${id}`}>Try again</a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11">
            <Link href="/books">Back to all books</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/books"
        className="inline-flex items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeftIcon className="size-4" aria-hidden="true" />
        All books
      </Link>

      <div className="mt-8">
        <BookDetail
          book={loaded.book}
          currentUser={{
            id: session.user.id,
            name: session.user.name,
            email: session.user.email,
          }}
        />
      </div>
    </div>
  );
}
