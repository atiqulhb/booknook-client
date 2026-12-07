import { BOOK_CATEGORIES, type BookCategory } from "@/lib/api/types";

export function parseBookCategory(
  value: string | null | undefined,
): BookCategory | null {
  if (!value) {
    return null;
  }

  return (BOOK_CATEGORIES as readonly string[]).includes(value)
    ? (value as BookCategory)
    : null;
}

export function bookHref(id: string) {
  return `/books/${id}`;
}
