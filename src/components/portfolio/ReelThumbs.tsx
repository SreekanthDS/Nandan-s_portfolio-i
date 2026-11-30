import { useState } from "react";
import { YouTubeThumb } from "@/components/YouTubeThumb";
import type { VideoItem } from "@/types/portfolio";
import { getYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";
import { MediaLightbox } from "./MediaLightbox";

const FALLBACK_REELS = [
  {
    n: "01",
    youtubeId: "ZAEffIrUddo",
    src: "https://img.youtube.com/vi/ZAEffIrUddo/maxresdefault.jpg",
    label: "PORTRAIT STUDY",
  },
  {
    n: "02",
    youtubeId: "Zlk9RT2I3Mo",
    src: "https://img.youtube.com/vi/Zlk9RT2I3Mo/maxresdefault.jpg",
    label: "NEW REEL",
  },
  {
    n: "03",
    youtubeId: "DJh0kUREaas",
    src: "https://img.youtube.com/vi/DJh0kUREaas/maxresdefault.jpg",
    label: "LATEST REEL",
  },
  {
    n: "04",
    youtubeId: "1NqU4Iyeb18",
    src: "https://img.youtube.com/vi/1NqU4Iyeb18/maxresdefault.jpg",
    label: "BEHIND SET",
  },
];

export function ReelThumbs({
  localFeaturedReels,
  localVerticalCuts,
}: {
  localFeaturedReels?: VideoItem[];
  localVerticalCuts?: VideoItem[];
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const sourceData =
    localFeaturedReels && localFeaturedReels.length > 0
      ? localFeaturedReels
      : localVerticalCuts && localVerticalCuts.length > 0
        ? localVerticalCuts
        : null;

  const reels = sourceData
    ? sourceData.slice(0, 4).map((v, i) => {
        const rawYtId = getYouTubeId(v.youtubeUrl || v.youtubeId || v.videoSrc || v.src);
        const ytId = rawYtId || undefined;
        const ytUrl = v.youtubeUrl || v.videoSrc || v.src;
        const fallbackImg = FALLBACK_REELS[i % FALLBACK_REELS.length]!.src;
        return {
          n: String(i + 1).padStart(2, "0"),
          youtubeId: ytId,
          youtubeUrl: ytUrl,
          src: (ytId ? getYouTubeThumbnail(ytId) : null) || v.poster || v.src || fallbackImg,
          label: (v.title || `REEL ${i + 1}`).toUpperCase(),
        };
      })
    : FALLBACK_REELS.map((r) => ({ ...r, youtubeUrl: undefined }));

  const activeReel = selectedIndex !== null ? reels[selectedIndex] : undefined;

  return (
    <>
      {reels.map((reel, idx) => (
        <button
          key={reel.youtubeId || reel.n}
          type="button"
          onClick={() => {
            if (reel.youtubeId) {
              setSelectedIndex(idx);
            } else if (reel.youtubeUrl) {
              window.open(reel.youtubeUrl, "_blank", "noopener,noreferrer");
            }
          }}
          aria-label={`Play ${reel.label}`}
          className="cursor-target group relative col-span-3 cursor-pointer overflow-hidden border-[3px] p-0 md:col-span-3 lg:col-span-3 lg:row-span-1"
          style={{
            borderColor: "var(--ink)",
            boxShadow: "5px 5px 0 var(--ink)",
            background: "var(--ink)",
            aspectRatio: "16 / 9",
          }}
        >
          {reel.youtubeId ? (
            <YouTubeThumb
              youtubeId={reel.youtubeId}
              alt={`${reel.label} thumbnail`}
              loading="lazy"
              className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <img
              src={reel.src}
              alt={`${reel.label} thumbnail`}
              loading="lazy"
              className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <div
            className="absolute inset-0 flex items-center justify-center transition-colors group-hover:bg-black/40"
            style={{ background: "rgba(45, 45, 45, 0.2)" }}
          >
            <div
              className="flex items-center justify-center transition-transform group-hover:scale-110"
              style={{
                width: 44,
                height: 44,
                background: "var(--y)",
                border: "2px solid var(--ink)",
                boxShadow: "3px 3px 0 var(--ink)",
                borderRadius: "50%",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--ink)">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </button>
      ))}

      {activeReel && activeReel.youtubeId && (
        <MediaLightbox
          items={[{ id: activeReel.n, title: activeReel.label, youtubeId: activeReel.youtubeId }]}
          aspectRatio="16 / 9"
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </>
  );
}
