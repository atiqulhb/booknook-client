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

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

/** Mongo ObjectIds are the only ids the detail route can resolve. */
export function isBookId(value: string) {
  return OBJECT_ID_PATTERN.test(value);
}
