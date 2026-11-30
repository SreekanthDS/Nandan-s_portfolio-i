import { lazy, useEffect, useState } from "react";
import { Play } from "lucide-react";
import { YouTubeThumb } from "@/components/YouTubeThumb";
import type { RippleSlide } from "@/components/RippleDisplacementSlider";
import type { VideoItem } from "@/types/portfolio";
import { isIOS, useDevice, useViewportVideo } from "@/lib/performance";
import { getYouTubeId } from "@/lib/youtube";
import { Deferred } from "./Deferred";

const RippleDisplacementSlider = lazy(() => import("@/components/RippleDisplacementSlider"));

const FALLBACK_CUTS: VideoItem[] = [
  {
    id: "1",
    title: "Direction & Colour Grading",
    tag: "16:9 FEATURE",
    youtubeUrl: "https://youtu.be/SfTPpYL9FTw?si=KC2pvI1gU343UbWB",
  },
  {
    id: "2",
    title: "Agua Walkthrough",
    tag: "16:9 FEATURE",
    youtubeUrl: "https://youtu.be/jneIrVAncBk?si=x5mBgWDFVgrFwihM",
  },
  {
    id: "3",
    title: "Diwali Box Master",
    tag: "16:9 FEATURE",
    youtubeUrl: "https://youtu.be/UZLwyXHU3lo?si=m65rVl52IirvaL6v",
  },
];

export function FramesTile({
  localGalleryImages,
  localRealEstateVideo,
  localCinematicCuts,
}: {
  localGalleryImages?: string[];
  localRealEstateVideo?: string;
  localCinematicCuts?: VideoItem[];
}) {
  const rawImages = localGalleryImages ?? [];
  const slides: RippleSlide[] = rawImages.map((img) => ({
    title: "",
    description: "",
    image: img,
  }));

  const cuts =
    localCinematicCuts && localCinematicCuts.length > 0
      ? localCutsFor(localCinematicCuts)
      : FALLBACK_CUTS;

  const [activeCutIdx, setActiveCutIdx] = useState(0);
  const [cutPlaying, setCutPlaying] = useState(false);
  const device = useDevice();

  const safeIdx = cuts.length > 0 ? activeCutIdx % cuts.length : 0;
  const currentCut = cuts[safeIdx];
  const horizontalVideo =
    currentCut?.youtubeUrl || currentCut?.videoSrc || localRealEstateVideo || "";
  const cinematicYtId = getYouTubeId(horizontalVideo);
  const { containerRef, videoRef } = useViewportVideo({
    rootMargin: "300px",
    autoPlayWhenInView: true,
  });

  const autoEmbed = !device.hydrating && device.isDesktop && !isIOS();
  const showEmbed = autoEmbed || cutPlaying;

  useEffect(() => {
    setCutPlaying(false);
  }, [activeCutIdx]);

  useEffect(() => {
    const v = videoRef.current;
    if (!cinematicYtId && horizontalVideo && v) {
      v.defaultMuted = true;
      v.muted = true;
      v.setAttribute("muted", "");
    }
  }, [horizontalVideo, cinematicYtId, videoRef]);

  return (
    <>
      <section
        className="tile relative col-span-6 flex h-full min-h-[320px] flex-col justify-between overflow-hidden p-0 md:col-span-3 md:min-h-[420px] lg:col-span-6 lg:row-span-3 lg:min-h-[500px]"
        style={{
          background: "var(--ink)",
          border: "3px solid var(--ink)",
          boxShadow: "6px 6px 0 var(--ink)",
        }}
      >
        <Deferred className="h-full min-h-full" minHeight="100%">
          <RippleDisplacementSlider slides={slides} interval={2500} className="h-full min-h-full" />
        </Deferred>
      </section>

      <section
        ref={containerRef}
        className="tile relative col-span-6 flex min-h-[380px] flex-col justify-between overflow-hidden p-4 md:col-span-3 md:min-h-[420px] lg:col-span-6 lg:row-span-3 lg:min-h-[500px]"
        style={{
          background: "var(--teal)",
          border: "3px solid var(--ink)",
          boxShadow: "6px 6px 0 var(--ink)",
        }}
      >
        <div className="z-10 mb-2 flex items-center justify-between">
          <span className="mono-label bg-black px-2 py-1 text-xs text-white">★ CINEMATIC CUT</span>
          <span className="mono-label text-xs font-bold" style={{ color: "var(--ink)" }}>
            {"// "}
            {currentCut?.tag || "16:9 FEATURE"}
          </span>
        </div>

        <div
          className="relative my-2 min-h-[240px] w-full flex-1 overflow-hidden lg:min-h-[360px]"
          style={{
            border: "3px solid var(--ink)",
            boxShadow: "4px 4px 0 var(--ink)",
            background: "#000",
          }}
        >
          {cinematicYtId ? (
            showEmbed ? (
              <iframe
                key={`${currentCut?.id ?? safeIdx}-${cinematicYtId}`}
                src={`https://www.youtube.com/embed/${cinematicYtId}?autoplay=1&mute=${autoEmbed ? 1 : 0}&loop=1&playlist=${cinematicYtId}&rel=0&playsinline=1`}
                title={currentCut?.title || "Cinematic Cut"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setCutPlaying(true)}
                aria-label={`Play ${currentCut?.title || "cinematic cut"}`}
                className="group absolute inset-0 h-full w-full"
              >
                <YouTubeThumb
                  youtubeId={cinematicYtId}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span
                  className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-[3px] transition-transform group-active:scale-95"
                  style={{
                    background: "var(--y)",
                    borderColor: "var(--ink)",
                    color: "var(--ink)",
                  }}
                >
                  <Play size={26} fill="currentColor" />
                </span>
              </button>
            )
          ) : horizontalVideo ? (
            <video
              ref={videoRef}
              key={horizontalVideo}
              src={horizontalVideo}
              autoPlay
              muted
              loop
              playsInline
              controls
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>

        <div className="z-10 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold" style={{ color: "var(--ink)" }}>
            {currentCut?.title || "Direction & Colour Grading"}
          </p>
          <div className="flex items-center gap-2">
            {cuts.length > 1 && (
              <div className="flex items-center gap-1">
                {cuts.map((c, idx) => (
                  <button
                    key={c.id || idx}
                    type="button"
                    data-no-tap-target
                    onClick={() => setActiveCutIdx(idx)}
                    className="cursor-pointer border-2 px-2 py-0.5 font-mono text-xs font-bold transition-all"
                    style={{
                      background: safeIdx === idx ? "var(--y)" : "var(--ink)",
                      color: safeIdx === idx ? "var(--ink)" : "#fff",
                      borderColor: "var(--ink)",
                      boxShadow: safeIdx === idx ? "2px 2px 0 var(--ink)" : "none",
                    }}
                    title={c.title || `Cut ${idx + 1}`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            )}
            <span
              className="sticker"
              style={{ background: "var(--y)", color: "var(--ink)", fontSize: 10 }}
            >
              {showEmbed || !cinematicYtId ? "PLAYING" : "TAP TO PLAY"}
            </span>
          </div>
        </div>
      </section>
    </>
  );
}

function localCutsFor(cuts: VideoItem[]): VideoItem[] {
  return cuts;
}
