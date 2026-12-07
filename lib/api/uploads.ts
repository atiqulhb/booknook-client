export const MAX_COVER_BYTES = 4 * 1024 * 1024;

export type UploadedCover = {
  url: string;
  deleteUrl: string | null;
};

type UploadResponse = {
  url?: string;
  deleteUrl?: string | null;
  error?: string;
};

/**
 * Send a cover to the authenticated Next.js proxy, which forwards it to
 * ImgBB. Errors are plain `Error`s because the route is first-party, not the
 * Express API.
 */
export async function uploadCover(file: File): Promise<UploadedCover> {
  const formData = new FormData();
  formData.append("file", file);

  let response: Response;

  try {
    response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error(
      "Could not reach the upload service. Check your connection and try again.",
    );
  }

  const payload = (await response
    .json()
    .catch(() => null)) as UploadResponse | null;

  if (!response.ok || !payload?.url) {
    throw new Error(
      payload?.error ?? "Could not upload the cover. Please try again.",
    );
  }

  return {
    url: payload.url,
    deleteUrl: payload.deleteUrl ?? null,
  };
}
