import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { BookCover } from "@/components/books/book-cover";
import { Badge } from "@/components/ui/badge";
import type { Book } from "@/lib/api/types";
import { bookHref } from "@/lib/books";
import { cn } from "@/lib/utils";

export function BookCard({ book }: { book: Book }) {
  const available = book.availableCopies > 0;

  return (
    <Link
      href={bookHref(book._id)}
      className="group flex h-full flex-col rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <div className="relative overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm transition-shadow duration-300 group-hover:shadow-md">
        <BookCover
          src={book.imageUrl}
          title={book.title}
          className="aspect-[2/3] w-full"
        />
        <Badge
          variant="secondary"
          className="absolute left-2.5 top-2.5 border border-border/60 bg-background/90 text-[11px] backdrop-blur-sm"
        >
          {book.category}
        </Badge>
        <span
          className={cn(
            "absolute right-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium backdrop-blur-sm",
            available
              ? "bg-background/90 text-primary"
              : "bg-destructive/90 text-destructive-foreground",
          )}
        >
          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
          {available ? `${book.availableCopies} available` : "All copies out"}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1 px-0.5 pt-3">
        <h2 className="line-clamp-2 font-serif text-lg leading-snug transition-colors group-hover:text-primary">
          {book.title}
        </h2>
        <p className="truncate text-sm text-muted-foreground">{book.author}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-medium text-primary">
          View details
          <ArrowRightIcon className="size-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
