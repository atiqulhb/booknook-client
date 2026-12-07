import { clearAccessTokenCache } from "@/lib/api/auth-token";
import { ApiError, type ApiErrorCode } from "@/lib/api/errors";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001"
).replace(/\/+$/, "");

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** Bearer token for endpoints that require authentication. */
  token?: string | null;
  signal?: AbortSignal;
  cache?: RequestCache;
};

type ApiSuccessEnvelope<T> = {
  success: true;
  data: T;
};

type ApiErrorEnvelope = {
  success: false;
  error: {
    code?: ApiErrorCode;
    message?: string;
    details?: unknown;
  };
};

function normalizePath(path: string) {
  return path.startsWith("/") ? path : `/${path}`;
}

function statusToCode(status: number): ApiErrorCode {
  switch (status) {
    case 400:
      return "VALIDATION_ERROR";
    case 401:
      return "UNAUTHORIZED";
    case 403:
      return "FORBIDDEN";
    case 404:
      return "NOT_FOUND";
    case 409:
      return "CONFLICT";
    default:
      return "INTERNAL_ERROR";
  }
}

function fallbackMessage(status: number) {
  switch (status) {
    case 400:
      return "Some of the details are not valid. Please check and try again.";
    case 401:
      return "Please log in to continue.";
    case 403:
      return "You do not have permission to do that.";
    case 404:
      return "We could not find what you were looking for.";
    case 409:
      return "That action conflicts with the current state. Refresh and try again.";
    default:
      return "The server ran into a problem. Please try again.";
  }
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

/**
 * Thin, typed wrapper around the Express API. Unwraps the
 * `{ success, data }` envelope and throws a normalized `ApiError` for every
 * non-2xx response, network failure, or malformed payload.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = "GET", body, token, signal, cache } = options;
  const headers: Record<string, string> = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${normalizePath(path)}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      cache,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Could not reach the BookNook server. Make sure it is running and try again.",
    );
  }

  const payload = await readJson(response);

  if (!response.ok) {
    const envelope = payload as ApiErrorEnvelope | null;

    if (response.status === 401 && token) {
      // The cached JWT is no longer accepted; force a fresh one next time.
      clearAccessTokenCache();
    }

    throw new ApiError(
      response.status,
      envelope?.error?.code ?? statusToCode(response.status),
      envelope?.error?.message ?? fallbackMessage(response.status),
      envelope?.error?.details,
    );
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    (payload as ApiSuccessEnvelope<T>).success !== true
  ) {
    throw new ApiError(
      response.status,
      "INTERNAL_ERROR",
      "The server returned an unexpected response. Please try again.",
    );
  }

  return (payload as ApiSuccessEnvelope<T>).data;
}
