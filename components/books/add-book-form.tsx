"use client";

import { BookForm } from "@/components/books/book-form";

export function AddBookForm({
  currentUser,
}: {
  currentUser: {
    name: string;
    email: string;
  };
}) {
  return <BookForm currentUser={currentUser} />;
}
