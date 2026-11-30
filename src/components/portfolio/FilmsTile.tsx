import { lazy, useState } from "react";
import type { VideoItem } from "@/types/portfolio";
import { getYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";
import { Deferred } from "./Deferred";
import { MediaLightbox } from "./MediaLightbox";

const PerspectiveCarousel = lazy(() =>
  import("@/components/PerspectiveCarousel").then((m) => ({
    default: m.PerspectiveCarousel,
  })),
);

const FALLBACK_FILMS: VideoItem[] = [
  {
    id: "01",
    title: "Portrait Study",
    tag: "PORTRAIT STUDY",
    youtubeId: "ZAEffIrUddo",
    poster: "https://img.youtube.com/vi/ZAEffIrUddo/maxresdefault.jpg",
  },
  {
    id: "02",
    title: "New Reel",
    tag: "SHORT",
    youtubeId: "Zlk9RT2I3Mo",
    poster: "https://img.youtube.com/vi/Zlk9RT2I3Mo/maxresdefault.jpg",
  },
  {
    id: "03",
    title: "Latest Reel",
    tag: "MUSIC VIDEO",
    youtubeId: "DJh0kUREaas",
    poster: "https://img.youtube.com/vi/DJh0kUREaas/maxresdefault.jpg",
  },
  {
    id: "04",
    title: "Behind Set",
    tag: "BEHIND SET",
    youtubeId: "1NqU4Iyeb18",
    poster: "https://img.youtube.com/vi/1NqU4Iyeb18/maxresdefault.jpg",
  },
];

export function FilmsTile({ localVerticalCuts }: { localVerticalCuts?: VideoItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const source =
    localVerticalCuts && localVerticalCuts.length > 0 ? localVerticalCuts : FALLBACK_FILMS;

  const items = source.map((v, idx) => {
    const ytId = getYouTubeId(v.youtubeUrl || v.youtubeId || v.videoSrc || v.src) || undefined;
    const title = v.title || `Film ${idx + 1}`;
    const tag = v.tag || "VERTICAL CUT";
    const id = v.id || String(idx + 1).padStart(2, "0");
    return {
      id,
      title,
      tag,
      src: v.videoSrc || v.src,
      poster: v.poster || (ytId ? getYouTubeThumbnail(ytId) || undefined : v.src),
      videoSrc: v.videoSrc || v.src,
      youtubeId: ytId,
      youtubeUrl: v.youtubeUrl,
    };
  });

  const safeOpenIdx = openIdx !== null && openIdx >= 0 && openIdx < items.length ? openIdx : null;

  return (
    <>
      <section
        id="films"
        className="tile col-span-6 p-5 sm:p-6 lg:col-span-12 lg:row-span-2"
        style={{ background: "var(--teal)", color: "var(--ink)" }}
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="display" style={{ fontSize: "clamp(1.8rem, 4vw, 3.2rem)" }}>
            VERTICAL{" "}
            <span
              style={{
                fontFamily: "var(--font-serif)",
                fontStyle: "italic",
                fontWeight: 400,
                textTransform: "none",
                color: "var(--orange)",
              }}
            >
              cuts.
            </span>
          </h2>
          <span className="sticker" style={{ background: "var(--ink)", color: "var(--y)" }}>
            ✦ TAP TO PLAY
          </span>
        </div>

        <div className="mt-4">
          <Deferred minHeight={320}>
            <PerspectiveCarousel
              items={items.map((f) => ({
                src: f.poster || f.src || "",
                videoSrc: f.videoSrc || f.src,
                youtubeId: f.youtubeId,
                youtubeUrl: f.youtubeUrl,
                title: `${f.id} / ${f.tag} — ${f.title}`,
                alt: f.title,
              }))}
              activeIndex={activeIdx}
              onActiveIndexChange={setActiveIdx}
              onItemActivate={(i) => setOpenIdx(i)}
              loop
              slideWidth={260}
              rotationStep={50}
              inactiveScale={0.82}
            />
          </Deferred>
        </div>
      </section>

      {safeOpenIdx !== null && (
        <MediaLightbox
          items={items}
          initialIndex={safeOpenIdx}
          aspectRatio="9 / 16"
          onClose={() => setOpenIdx(null)}
        />
      )}
    </>
  );
}
