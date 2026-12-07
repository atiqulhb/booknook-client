import { auth } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set([
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

type ImgbbResponse = {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
    delete_url?: string;
  };
  error?: {
    message?: string;
  };
};

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/**
 * Authenticated proxy for ImgBB so the API key stays on the server and never
 * reaches the browser bundle.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) {
    return jsonError("Please log in to upload a cover image.", 401);
  }

  const apiKey = process.env.IMGBB_API_KEY;

  if (!apiKey) {
    return jsonError(
      "Cover uploads are not configured on this server yet. Paste an image URL instead.",
      503,
    );
  }

  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return jsonError("The upload could not be read. Please try again.", 400);
  }

  const file = form.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return jsonError("Choose an image file to upload.", 400);
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return jsonError("Use a JPG, PNG, WebP, or GIF image.", 415);
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return jsonError("Keep the cover image under 4 MB.", 413);
  }

  const body = new FormData();
  body.append("image", file, file.name || "cover");
  body.append("name", `booknook-${session.user.id}-${Date.now()}`);

  let response: Response;

  try {
    response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body, cache: "no-store" },
    );
  } catch {
    return jsonError(
      "Could not reach ImgBB. Check your connection and try again.",
      502,
    );
  }

  const payload = (await response
    .json()
    .catch(() => null)) as ImgbbResponse | null;
  // `display_url` can be a resized variant, so prefer the original file URL.
  const url = payload?.data?.url ?? payload?.data?.display_url;

  if (!response.ok || !payload?.success || !url) {
    return jsonError(
      payload?.error?.message ??
        "ImgBB rejected the upload. Please try another image.",
      502,
    );
  }

  return Response.json({
    url,
    deleteUrl: payload.data?.delete_url ?? null,
  });
}
