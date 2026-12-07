"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BookOpenIcon,
  RefreshCwIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { BookGrid, BookGridSkeleton } from "@/components/books/book-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApiQuery } from "@/hooks/use-api-query";
import { listBooks } from "@/lib/api/books";
import { getErrorMessage } from "@/lib/api/errors";
import { BOOK_CATEGORIES, type BookCategory } from "@/lib/api/types";
import { parseBookCategory } from "@/lib/books";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 350;

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:bg-secondary hover:text-secondary-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function BookCatalog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlQuery = (searchParams.get("q") ?? "").trim();
  const urlCategory = parseBookCategory(searchParams.get("category"));

  // Input state is local for responsive typing. `forUrl` records which URL the
  // draft belongs to, so back/forward navigation replaces a stale draft without
  // synchronizing state inside an effect.
  const [draft, setDraft] = useState({ text: urlQuery, forUrl: urlQuery });
  const searchText = draft.forUrl === urlQuery ? draft.text : urlQuery;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const booksQuery = useApiQuery(
    `books:${urlQuery}:${urlCategory ?? "all"}`,
    (signal) =>
      listBooks(
        {
          q: urlQuery || undefined,
          category: urlCategory ?? undefined,
        },
        { signal },
      ),
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  function cancelPendingSearch() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function replaceParams(mutate: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(window.location.search);
    mutate(params);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function handleSearchChange(value: string) {
    setDraft({ text: value, forUrl: urlQuery });
    cancelPendingSearch();

    timerRef.current = setTimeout(() => {
      const next = value.trim();
      replaceParams((params) => {
        if (next) {
          params.set("q", next);
        } else {
          params.delete("q");
        }
      });
    }, SEARCH_DEBOUNCE_MS);
  }

  function applySearchNow() {
    cancelPendingSearch();
    const next = searchText.trim();
    replaceParams((params) => {
      if (next) {
        params.set("q", next);
      } else {
        params.delete("q");
      }
    });
  }

  function handleCategoryChange(category: BookCategory | null) {
    cancelPendingSearch();
    const nextQuery = searchText.trim();
    setDraft({ text: nextQuery, forUrl: urlQuery });

    replaceParams((params) => {
      if (category) {
        params.set("category", category);
      } else {
        params.delete("category");
      }

      if (nextQuery) {
        params.set("q", nextQuery);
      } else {
        params.delete("q");
      }
    });
  }

  function clearSearch() {
    cancelPendingSearch();
    setDraft({ text: "", forUrl: urlQuery });
    replaceParams((params) => params.delete("q"));
  }

  function clearFilters() {
    cancelPendingSearch();
    setDraft({ text: "", forUrl: urlQuery });
    replaceParams((params) => {
      params.delete("q");
      params.delete("category");
    });
  }

  const hasFilters = Boolean(urlQuery || urlCategory);

  return (
    <div>
      <div className="flex flex-col gap-4">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            applySearchNow();
          }}
          className="relative w-full max-w-md"
        >
          <label htmlFor="book-search" className="sr-only">
            Search books by title or author
          </label>
          <SearchIcon
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="book-search"
            type="search"
            value={searchText}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search by title or author"
            autoComplete="off"
            className="h-11 pl-9 pr-10 [&::-webkit-search-cancel-button]:hidden"
          />
          {searchText ? (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <XIcon className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </form>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by category"
        >
          <FilterChip
            active={!urlCategory}
            onClick={() => handleCategoryChange(null)}
          >
            All
          </FilterChip>
          {BOOK_CATEGORIES.map((category) => (
            <FilterChip
              key={category}
              active={urlCategory === category}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="mt-8 flex min-h-6 items-center justify-between gap-3 border-t border-border/70 pt-4">
        <p
          className="text-sm text-muted-foreground"
          aria-live="polite"
          aria-atomic="true"
        >
          {booksQuery.status === "loading"
            ? "Finding books on the shelf…"
            : booksQuery.status === "error"
              ? "We could not load the shelf."
              : booksQuery.data.length === 0
                ? "No books to show."
                : `${pluralize(booksQuery.data.length, "book")}${
                    urlQuery ? ` for “${urlQuery}”` : ""
                  }${urlCategory ? ` in ${urlCategory}` : ""}`}
        </p>

        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        ) : null}
      </div>

      <div className="mt-6">
        {booksQuery.status === "loading" ? (
          <BookGridSkeleton />
        ) : booksQuery.status === "error" ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
            <h2 className="font-serif text-2xl">The shelf did not load</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {getErrorMessage(booksQuery.error)}
            </p>
            <Button className="mt-6" onClick={booksQuery.reload}>
              <RefreshCwIcon className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : booksQuery.data.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <BookOpenIcon
              className="mx-auto size-9 text-muted-foreground/60"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-serif text-2xl">
              {hasFilters ? "No books match those filters" : "The shelf is empty"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {hasFilters
                ? "Try a shorter search term, a different category, or clear the filters to see everything."
                : "No one has added a book yet. Be the first to put something on the shelf."}
            </p>
            {hasFilters ? (
              <Button variant="outline" className="mt-6" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button asChild className="mt-6">
                <Link href="/add-book">Add the first book</Link>
              </Button>
            )}
          </div>
        ) : (
          <BookGrid books={booksQuery.data} />
        )}
      </div>
    </div>
  );
}
