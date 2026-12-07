import { apiFetch } from "@/lib/api/client";
import type {
  Book,
  BookCategory,
  CreateBookInput,
  UpdateBookInput,
} from "@/lib/api/types";

export type ListBooksParams = {
  limit?: number;
  category?: BookCategory;
  q?: string;
  mine?: boolean;
};

export type RequestOptions = {
  token?: string | null;
  signal?: AbortSignal;
};

function buildQuery(params: ListBooksParams) {
  const search = new URLSearchParams();

  if (params.limit !== undefined) {
    search.set("limit", String(params.limit));
  }

  if (params.category) {
    search.set("category", params.category);
  }

  if (params.q?.trim()) {
    search.set("q", params.q.trim());
  }

  if (params.mine) {
    search.set("mine", "true");
  }

  const query = search.toString();
  return query ? `?${query}` : "";
}

export function listBooks(
  params: ListBooksParams = {},
  options: RequestOptions = {},
) {
  return apiFetch<Book[]>(`/books${buildQuery(params)}`, {
    token: options.token,
    signal: options.signal,
  });
}

export function getBook(id: string, options: RequestOptions = {}) {
  return apiFetch<Book>(`/books/${encodeURIComponent(id)}`, {
    signal: options.signal,
  });
}

export function createBook(input: CreateBookInput, token: string) {
  return apiFetch<Book>("/books", {
    method: "POST",
    body: input,
    token,
  });
}

export function updateBook(
  id: string,
  input: UpdateBookInput,
  token: string,
) {
  return apiFetch<Book>(`/books/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: input,
    token,
  });
}

export function deleteBook(id: string, token: string) {
  return apiFetch<{ id: string }>(`/books/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}
