import { apiFetch } from "@/lib/api/client";
import type {
  BorrowResult,
  BorrowWithBook,
  ReturnBorrowResult,
} from "@/lib/api/types";

export function listBorrows(token: string, signal?: AbortSignal) {
  return apiFetch<BorrowWithBook[]>("/borrows", { token, signal });
}

export function borrowBook(bookId: string, token: string) {
  return apiFetch<BorrowResult>("/borrows", {
    method: "POST",
    body: { bookId },
    token,
  });
}

export function returnBorrow(borrowId: string, token: string) {
  return apiFetch<ReturnBorrowResult>(
    `/borrows/${encodeURIComponent(borrowId)}`,
    { method: "DELETE", token },
  );
}
