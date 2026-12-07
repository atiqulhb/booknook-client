import { ApiError } from "@/lib/api/errors";

const TOKEN_ENDPOINT = "/api/auth/token";
const REFRESH_MARGIN_MS = 60_000;
const FALLBACK_LIFETIME_MS = 5 * 60_000;

type CachedToken = {
  token: string;
  expiresAt: number;
};

let cachedToken: CachedToken | null = null;
let pendingToken: Promise<string> | null = null;

function decodeExpiry(token: string) {
  const fallback = Date.now() + FALLBACK_LIFETIME_MS;

  try {
    const payloadPart = token.split(".")[1];

    if (!payloadPart) {
      return fallback;
    }

    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };

    return typeof payload.exp === "number"
      ? payload.exp * 1000
      : fallback;
  } catch {
    return fallback;
  }
}

async function requestToken(): Promise<string> {
  let response: Response;

  try {
    response = await fetch(TOKEN_ENDPOINT, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Could not reach the authentication service. Please try again.",
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new ApiError(
      401,
      "UNAUTHORIZED",
      "Your session has expired. Please log in again.",
    );
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      "INTERNAL_ERROR",
      "Could not prepare your request. Please try again.",
    );
  }

  const payload = (await response.json().catch(() => null)) as {
    token?: unknown;
  } | null;

  if (!payload || typeof payload.token !== "string" || !payload.token) {
    throw new ApiError(
      response.status,
      "INTERNAL_ERROR",
      "Could not prepare your request. Please try again.",
    );
  }

  return payload.token;
}

/**
 * Fetch a short-lived JWT for the Express API and keep it in memory only.
 * The token is never written to localStorage or exposed in a cookie.
 * Concurrent callers share a single in-flight request.
 */
export async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt - REFRESH_MARGIN_MS > Date.now()) {
    return cachedToken.token;
  }

  if (!pendingToken) {
    pendingToken = requestToken()
      .then((token) => {
        cachedToken = { token, expiresAt: decodeExpiry(token) };
        return token;
      })
      .finally(() => {
        pendingToken = null;
      });
  }

  return pendingToken;
}

/** Drop the in-memory token when the session ends. */
export function clearAccessTokenCache() {
  cachedToken = null;
  pendingToken = null;
}
