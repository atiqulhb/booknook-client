export { apiFetch, API_BASE_URL } from "@/lib/api/client";
export type { ApiRequestOptions } from "@/lib/api/client";
export { ApiError, getErrorMessage, isApiError } from "@/lib/api/errors";
export type { ApiErrorCode } from "@/lib/api/errors";
export { clearAccessTokenCache, getAccessToken } from "@/lib/api/auth-token";
export {
  createBook,
  deleteBook,
  getBook,
  listBooks,
  updateBook,
} from "@/lib/api/books";
export type { ListBooksParams, RequestOptions } from "@/lib/api/books";
export { borrowBook, listBorrows, returnBorrow } from "@/lib/api/borrows";
export { MAX_COVER_BYTES, uploadCover } from "@/lib/api/uploads";
export type { UploadedCover } from "@/lib/api/uploads";
export * from "@/lib/api/types";
