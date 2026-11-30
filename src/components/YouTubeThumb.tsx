import { useState, type ImgHTMLAttributes } from "react";
import { getYouTubeThumbnail } from "@/lib/youtube";

interface YouTubeThumbProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  youtubeId: string;
}

/**
 * Renders a YouTube video thumbnail and automatically falls back from
 * maxresdefault -> hqdefault if the high-res image is missing (404 or 120px placeholder).
 */
export function YouTubeThumb({
  youtubeId,
  alt = "",
  onLoad,
  onError,
  ...props
}: YouTubeThumbProps) {
  const [quality, setQuality] = useState<"maxresdefault" | "hqdefault">("maxresdefault");
  const src = getYouTubeThumbnail(youtubeId, quality) || "";

  return (
    <img
      {...props}
      src={src}
      alt={alt}
      onLoad={(e) => {
        const img = e.currentTarget;
        if (quality === "maxresdefault" && img.naturalWidth > 0 && img.naturalWidth <= 120) {
          setQuality("hqdefault");
        }
        onLoad?.(e);
      }}
      onError={(e) => {
        if (quality === "maxresdefault") {
          setQuality("hqdefault");
        }
        onError?.(e);
      }}
    />
  );
}
