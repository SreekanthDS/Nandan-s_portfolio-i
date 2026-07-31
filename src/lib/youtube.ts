/**
 * Helper utilities for parsing YouTube URLs/IDs and generating thumbnail/embed URLs.
 */

/**
 * Extracts YouTube 11-character video ID from a URL or raw ID string.
 */
export function getYouTubeId(urlOrId?: string): string | null {
  if (!urlOrId) return null;
  const str = urlOrId.trim();

  // If it's already a raw 11-character YouTube video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
    return str;
  }

  // Match common YouTube URL formats:
  // - https://www.youtube.com/watch?v=VIDEO_ID
  // - https://youtu.be/VIDEO_ID
  // - https://www.youtube.com/shorts/VIDEO_ID
  // - https://www.youtube.com/embed/VIDEO_ID
  const regExp = /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = str.match(regExp);

  if (match && match[1] && match[1].length === 11) {
    return match[1];
  }

  return null;
}

/**
 * Returns YouTube thumbnail URL for a given YouTube URL or ID.
 */
export function getYouTubeThumbnail(
  urlOrId?: string,
  quality: "default" | "hqdefault" | "sddefault" | "maxresdefault" = "maxresdefault"
): string | null {
  const id = getYouTubeId(urlOrId);
  if (!id) return null;
  return `https://img.youtube.com/vi/${id}/${quality}.jpg`;
}

/**
 * Generates iframe embed URL for a YouTube URL or ID with custom parameters.
 */
export function getYouTubeEmbedUrl(
  urlOrId?: string,
  params: Record<string, string | number | boolean> = {}
): string | null {
  const id = getYouTubeId(urlOrId);
  if (!id) return null;

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    searchParams.set(key, String(val));
  });

  const queryString = searchParams.toString();
  return `https://www.youtube.com/embed/${id}${queryString ? `?${queryString}` : ""}`;
}
