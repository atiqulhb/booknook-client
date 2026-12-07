import Link from "next/link";
import { BookOpenIcon, HomeIcon } from "lucide-react";
import { BookNookMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:py-28">
      <BookNookMark className="h-10 w-auto text-primary/70" />

      <p className="mt-7 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
        404 — Page not found
      </p>
      <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
        This page is off the shelf
      </h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        The address you followed does not lead to a page in BookNook. The book
        may have been removed, or the link may have a typo.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="h-11">
          <Link href="/">
            <HomeIcon className="size-4" aria-hidden="true" />
            Back home
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-11">
          <Link href="/books">
            <BookOpenIcon className="size-4" aria-hidden="true" />
            Browse all books
          </Link>
        </Button>
      </div>
    </div>
  );
}
