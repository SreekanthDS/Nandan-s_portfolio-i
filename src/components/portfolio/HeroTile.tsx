import { useEffect } from "react";
import { YouTubeThumb } from "@/components/YouTubeThumb";
import { useDevice, useViewportVideo } from "@/lib/performance";
import { getYouTubeId } from "@/lib/youtube";

export function HeroTile({ heroVideoSrc }: { heroVideoSrc?: string }) {
  const videoSrc = heroVideoSrc || "";
  const youtubeId = getYouTubeId(videoSrc);
  const device = useDevice();
  const { containerRef, videoRef } = useViewportVideo({
    rootMargin: "300px",
    autoPlayWhenInView: true,
  });

  const useHeroMotion = !device.hydrating && device.tier !== "lite" && !device.reducedMotion;

  useEffect(() => {
    const v = videoRef.current;
    if (!youtubeId && videoSrc && v) {
      v.defaultMuted = true;
      v.muted = true;
      v.setAttribute("muted", "");
    }
  }, [videoSrc, videoRef, youtubeId]);

  return (
    <section
      ref={containerRef}
      id="home"
      className="tile relative col-span-6 min-h-[300px] max-h-[380px] overflow-hidden sm:min-h-[340px] sm:max-h-[440px] lg:col-span-12 lg:row-span-2 lg:min-h-[420px] lg:max-h-[520px]"
      style={{ background: "#000" }}
    >
      {youtubeId ? (
        <YouTubeThumb
          youtubeId={youtubeId}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}

      {youtubeId ? (
        useHeroMotion ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&loop=1&playlist=${youtubeId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&cc_load_policy=0&disablekb=1&playsinline=1`}
              title="Hero background video"
              allow="autoplay; encrypted-media"
              loading="lazy"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[150%] w-[150%] min-h-full min-w-full -translate-x-1/2 -translate-y-1/2 scale-125 object-cover"
              style={{ border: "none" }}
            />
          </div>
        ) : null
      ) : useHeroMotion && videoSrc ? (
        <video
          ref={videoRef}
          key={videoSrc}
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0.28) 58%, rgba(0,0,0,0.62) 80%, rgba(0,0,0,0.85) 100%)",
        }}
      />

      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-6 lg:p-10">
        <h1
          className="display leading-[0.95]"
          style={{
            fontSize: "clamp(1.6rem, 7.5vw, 4.2rem)",
            color: "#fff",
            letterSpacing: "-0.02em",
            textWrap: "balance",
          }}
        >
          <span>NANDAN</span>{" "}
          <span
            style={{
              fontFamily: "var(--font-serif)",
              fontStyle: "italic",
              fontWeight: 400,
              color: "var(--orange)",
              textTransform: "none",
              letterSpacing: "-0.03em",
            }}
          >
            nabodit
          </span>{" "}
          <span style={{ color: "var(--teal)" }}>BISWAL</span>
        </h1>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 sm:mt-3 sm:gap-x-4">
          <span
            className="display text-[13px] sm:text-[15px]"
            style={{ color: "#fff", letterSpacing: "0.02em" }}
          >
            Visual artist
          </span>
          <span className="mono-label" style={{ color: "rgba(255,255,255,0.75)" }}>
            {"// photo · cine · colour"}
          </span>
        </div>

        <p
          className="mt-1.5 text-xs sm:mt-2 sm:text-sm"
          style={{ color: "rgba(255,255,255,0.75)", letterSpacing: "0.01em" }}
        >
          Loud, honest picture-making — cut on caffeine.
        </p>
      </div>
    </section>
  );
}
