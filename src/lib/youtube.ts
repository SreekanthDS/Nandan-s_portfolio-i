/**
 * Helper utilities for parsing YouTube URLs/IDs and generating thumbnail/embed URLs.
 */

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts YouTube 11-character video ID from a URL or raw ID string.
 */
export function getYouTubeId(urlOrId?: string): string | null {
  if (!urlOrId) return null;
  const str = urlOrId.trim();

  if (YOUTUBE_ID_RE.test(str)) {
    return str;
  }

  const regExp =
    /(?:youtu\.be\/|youtube\.com\/(?:v\/|u\/\w\/|embed\/|shorts\/|live\/|watch\?(?:[^#&]*&)?v=))([a-zA-Z0-9_-]{11})(?:[?&#/]|$)/;
  const match = str.match(regExp);

  if (match && match[1] && YOUTUBE_ID_RE.test(match[1])) {
    return match[1];
  }

  return null;
}

/**
 * Returns YouTube thumbnail URL for a given YouTube URL or ID.
 */
export function getYouTubeThumbnail(
  urlOrId?: string,
  quality: "default" | "hqdefault" | "sddefault" | "maxresdefault" = "maxresdefault",
): string | null {
  const id = getYouTubeId(urlOrId);
  if (!id) return null;
  return `https://img.youtube.com/vi/${id}/${quality}.jpg`;
}
