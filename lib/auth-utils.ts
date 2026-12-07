const FALLBACK_PATH = "/";

/**
 * Only same-origin relative paths are valid return targets. This blocks
 * protocol-relative URLs (`//evil.example`), absolute URLs, and backslash
 * tricks before any redirect happens.
 */
export function safeCallbackURL(
  value: string | null | undefined,
  fallback: string = FALLBACK_PATH,
): string {
  if (!value) {
    return fallback;
  }

  const trimmed = value.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\")
  ) {
    return fallback;
  }

  try {
    const url = new URL(trimmed, "https://booknook.invalid");

    if (url.origin !== "https://booknook.invalid") {
      return fallback;
    }

    return `${url.pathname}${url.search}${url.hash}` || fallback;
  } catch {
    return fallback;
  }
}

export function getInitials(
  name: string | null | undefined,
  email?: string | null,
): string {
  const source = name?.trim() || email?.split("@")[0]?.trim() || "";

  if (!source) {
    return "BN";
  }

  const parts = source.split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
