import { createFileRoute } from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import wedding from "@/assets/gallery-wedding.jpg";
import portrait from "@/assets/gallery-portrait.jpg";
import travel from "@/assets/gallery-travel.jpg";
import street from "@/assets/gallery-street.jpg";
import cinematic from "@/assets/gallery-cinematic.jpg";
import bts from "@/assets/gallery-bts.jpg";
import LogoLoop from "@/components/LogoLoop";
import { cn } from "@/lib/utils";
import { z } from "zod";
import Preloader from "@/components/Preloader";

import type { RippleSlide } from "@/components/RippleDisplacementSlider";
import NotchNavbar from "@/components/NotchNavbar";
import { Play } from "lucide-react";
import { useViewportVideo, useDevice, useInViewOnce, isIOS } from "@/lib/performance";
import { getYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";

/* Heavy, below-the-fold widgets are code-split so they stay out of the initial
   bundle — Three.js, framer-motion carousels and the WebGL background only
   download once the tile that needs them is close to the viewport. */
const MagneticCarousel = lazy(() => import("@/components/MagneticCarousel"));
const PerspectiveCarousel = lazy(() =>
  import("@/components/PerspectiveCarousel").then((m) => ({ default: m.PerspectiveCarousel })),
);
const FluidMorphBg = lazy(() =>
  import("@/components/FluidMorphBg").then((m) => ({ default: m.FluidMorphBg })),
);
const RippleDisplacementSlider = lazy(() => import("@/components/RippleDisplacementSlider"));

/** Mounts children only once the placeholder scrolls near the viewport. */
function Deferred({
  className,
  minHeight,
  children,
}: {
  className?: string;
  minHeight?: number | string;
  children: React.ReactNode;
}) {
  const { ref, seen } = useInViewOnce("300px");
  return (
    <div ref={ref} className={className} style={minHeight ? { minHeight } : undefined}>
      {seen ? <Suspense fallback={null}>{children}</Suspense> : null}
    </div>
  );
}


const HERO_POSTER =
  getYouTubeThumbnail(
    getYouTubeId((mediaManifest as { heroVideoUrl?: string }).heroVideoUrl || "") || "",
  ) || "";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nandan Nabodit Biswal · Visual Artist, Mumbai" },
      {
        name: "description",
        content:
          "Loud & honest photography by Nandan Nabodit Biswal — Mumbai. Editorial, cinematic and documentary work built inside a maximalist bento.",
      },
      { property: "og:title", content: "Nandan Nabodit Biswal — Visual Artist" },
      {
        property: "og:description",
        content: "Maximalist portfolio: photography, cinematography and colour.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(HERO_POSTER
        ? [
            { property: "og:image", content: HERO_POSTER },
            { name: "twitter:image", content: HERO_POSTER },
          ]
        : []),
    ],
    links: [
      // LCP is the hero still — start it in parallel with the HTML.
      { rel: "preconnect", href: "https://img.youtube.com" },
      ...(HERO_POSTER
        ? [{ rel: "preload", as: "image", href: HERO_POSTER }]
        : []),
    ],
  }),
  component: BentoHome,
});

const WORK = [
  { n: "01", src: wedding, cat: "Weddings", title: "Vows, Room 214", place: "Udaipur, 2024" },
  { n: "02", src: portrait, cat: "Portraits", title: "Afternoon Light", place: "Bandra, 2024" },
  { n: "03", src: travel, cat: "Travel & Landscape", title: "First Light", place: "Himachal, 2023" },
  { n: "04", src: street, cat: "Street & Documentary", title: "Monsoon Neon", place: "Mumbai, 2024" },
  { n: "05", src: cinematic, cat: "Cinematic Stills", title: "Amber Room", place: "Studio, 2025" },
  { n: "06", src: bts, cat: "Behind the Scenes", title: "Set Life", place: "Film City, 2024" },
];

import mediaManifest from "@/assets/media-manifest.json";

const DEFAULT_LOGOS = mediaManifest.logos;
const DEFAULT_VERTICAL_CUTS = mediaManifest.verticalCuts;
const DEFAULT_MAGNETIC_REELS = mediaManifest.magneticReels;
const DEFAULT_GRADE_TILES = mediaManifest.grades;
const DEFAULT_GALLERY_IMAGES = mediaManifest.photos;
const DEFAULT_CINEMATIC_CUTS = (mediaManifest as { cinematicCuts?: any[]; cinematiccuts?: any[] }).cinematicCuts || (mediaManifest as { cinematicCuts?: any[]; cinematiccuts?: any[] }).cinematiccuts;
const DEFAULT_FEATURED_REELS = (mediaManifest as { featuredReels?: any[]; featuredreels?: any[] }).featuredReels || (mediaManifest as { featuredReels?: any[]; featuredreels?: any[] }).featuredreels;

function BentoHome() {
  const heroVideoSrc = (mediaManifest as { heroVideoUrl?: string }).heroVideoUrl || "/Hero_video/hero_video.mp4";
  const cinematicVideoSrc = (mediaManifest as { cinematicVideoUrl?: string }).cinematicVideoUrl || "/real_estate/Real Estate.mp4";

  return (
    <main
      className="grain-editorial min-h-[100dvh] relative"
      style={{
        background: "transparent",
        color: "var(--ink)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <Preloader isLoading={false} />
      <Suspense fallback={null}>
        <FluidMorphBg className="fixed inset-0 -z-10 pointer-events-none" />
      </Suspense>
      <NotchNavbar />
      <div className="px-3 pb-8 pt-[calc(5rem+env(safe-area-inset-top))] sm:px-6 sm:pt-[calc(6rem+env(safe-area-inset-top))] lg:px-8">
        <div className="mx-auto grid max-w-[1400px] auto-rows-auto grid-cols-6 gap-4 sm:gap-5 lg:grid-cols-12">
          <HeroTile heroVideoSrc={heroVideoSrc} />
          <LogoStrip localLogos={DEFAULT_LOGOS} />
          <GalleryTile folders={DEFAULT_MAGNETIC_REELS} />
          <ReelThumbs localFeaturedReels={DEFAULT_FEATURED_REELS} localVerticalCuts={DEFAULT_VERTICAL_CUTS} />
          <GradeTiles localGradeTiles={DEFAULT_GRADE_TILES} />
          <FilmsTile localVerticalCuts={DEFAULT_VERTICAL_CUTS} />
          <FramesTile localGalleryImages={DEFAULT_GALLERY_IMAGES} localCinematicCuts={DEFAULT_CINEMATIC_CUTS} localRealEstateVideo={cinematicVideoSrc} />
          <ContactTile />
        </div>
      </div>
    </main>
  );
}

/* ---------------- Tiles ---------------- */

function HeroTile({ heroVideoSrc }: { heroVideoSrc?: string }) {
  const videoSrc = heroVideoSrc || "/Hero_video/hero_video.mp4";
  const youtubeId = getYouTubeId(videoSrc);
  const device = useDevice();
  const { containerRef, videoRef } = useViewportVideo({ rootMargin: "300px", autoPlayWhenInView: true });

  // Phones get the moving hero too; only lite-tier devices and reduced-motion
  // users fall back to the instant still frame.
  const useHeroMotion =
    !device.hydrating &&
    device.tier !== "lite" &&
    !device.reducedMotion;





  useEffect(() => {
    const v = videoRef.current;
    if (!youtubeId && v) {
      // Safari/iOS: `muted` must be true before the element loads or autoplay is blocked.
      v.defaultMuted = true;
      v.muted = true;
      v.setAttribute("muted", "");
      v.play().catch(() => {});
    }
  }, [videoSrc, videoRef, youtubeId]);

  return (
    <section
      ref={containerRef}
      id="home"
      className="tile relative col-span-6 min-h-[300px] max-h-[380px] overflow-hidden sm:min-h-[340px] sm:max-h-[440px] lg:col-span-12 lg:row-span-2 lg:min-h-[420px] lg:max-h-[520px]"
      style={{ background: "#000" }}
    >
      {/* Poster always paints first — iOS Safari blocks iframe/video autoplay,
          so without this the hero is a black box on iPhone. */}
      {youtubeId ? (
        <img
          src={getYouTubeThumbnail(youtubeId) || ""}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}

      {youtubeId ? (
        useHeroMotion ? (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&loop=1&playlist=${youtubeId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&cc_load_policy=0&disablekb=1&playsinline=1`}
              title="Hero background video"
              allow="autoplay; encrypted-media"
              loading="lazy"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] min-w-full min-h-full object-cover scale-125 pointer-events-none"
              style={{ border: "none" }}
            />
          </div>
        ) : null
      ) : useHeroMotion ? (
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

      {/* Bottom scrim for legibility. Full-height and starting fully
          transparent — the old 2/3-height version began at rgba(0,0,0,0.15),
          which drew a hard horizontal seam across the middle of the video. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0.28) 58%, rgba(0,0,0,0.62) 80%, rgba(0,0,0,0.85) 100%)",
        }}
      />


      {/* bottom-left copy */}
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
          <span className="display text-[13px] sm:text-[15px]" style={{ color: "#fff", letterSpacing: "0.02em" }}>
            Visual artist
          </span>
          <span className="mono-label" style={{ color: "rgba(255,255,255,0.75)" }}>
            // photo · cine · colour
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

const BRAND_LINKS: Record<string, { title: string; href: string }> = {
  "jw_marriott": { title: "JW Marriott", href: "https://www.marriott.com/jw-marriott/travel.mi" },
  "hyatt_regency": { title: "Hyatt Regency", href: "https://www.hyatt.com" },
  "acid_moons": { title: "Acid Moons", href: "https://acidmoons.com" },
  "acid moons": { title: "Acid Moons", href: "https://acidmoons.com" },
  "acid moons ": { title: "Acid Moons", href: "https://acidmoons.com" },
  "mark_weins": { title: "Mark Wiens", href: "https://www.youtube.com/@markwiens" },
  "the-kin-hotel": { title: "The Kin Hotel", href: "https://thekinhotel.com" },
  "the_chosen": { title: "The Chosen", href: "https://www.youtube.com/@TheChosenSeries" },
  "channels4_profile": { title: "5 Things Show", href: "https://www.youtube.com/@5ThingsShow" },
  "screenshot 2026-07-28 131329": { title: "Avinash Kotekar", href: "https://avinashkotekar.com/home/" },
};

function LogoStrip({ localLogos }: { localLogos?: string[] }) {
  const hasLocalLogos = localLogos && localLogos.length > 0;

  /* Build logo items for LogoLoop — each item is a vertical stack:
     logo image on top + company name bento tile below */
  const logos = hasLocalLogos
    ? localLogos.slice(0, 8).map((logoSrc) => {
        const filename = logoSrc.split("/").pop() || "";
        const stem = filename.substring(0, filename.lastIndexOf(".")).toLowerCase();
        let match = BRAND_LINKS[stem];
        if (!match) {
          const key = Object.keys(BRAND_LINKS).find(
            (k) => stem.includes(k) || k.includes(stem)
          );
          if (key) match = BRAND_LINKS[key];
        }

        const href = match?.href;
        const title = match?.title || stem.replace(/[_-]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
        const hasValidHref = Boolean(href && href !== "#");

        return (
          <a
            key={logoSrc}
            href={hasValidHref ? href : undefined}
            target={hasValidHref ? "_blank" : undefined}
            rel={hasValidHref ? "noopener noreferrer" : undefined}
            onClick={(e) => {
              if (!hasValidHref) e.preventDefault();
            }}
            title={hasValidHref ? `Visit ${title}` : title}
            className={cn(
              "group flex flex-col items-center gap-2.5 no-underline shrink-0",
              hasValidHref ? "cursor-pointer" : "cursor-default"
            )}
          >
            {/* Logo image container — standardized square tile */}
            <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 aspect-square rounded-2xl bg-white/[0.04] border border-white/10 p-3 transition-all duration-300 group-hover:scale-105 group-hover:border-[var(--y)] group-hover:bg-white/[0.08] group-hover:shadow-[0_0_20px_rgba(255,200,0,0.25)]">
              <img
                src={logoSrc}
                alt={title}
                className="w-full h-full object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            {/* Company name bento tile */}
            <div className="flex items-center justify-center px-3 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 group-hover:border-[var(--y)] group-hover:shadow-[0_0_12px_var(--y)] transition-all duration-300 max-w-[140px]">
              <span
                className="text-white/80 group-hover:text-[var(--y)] transition-colors duration-200 text-center"
                style={{
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  fontSize: 10,
                  letterSpacing: "0.14em",
                  whiteSpace: "nowrap",
                  textTransform: "uppercase",
                }}
              >
                {title}
              </span>
            </div>
          </a>
        );
      })
    : [
        { name: "JW Marriott", href: "https://www.marriott.com/jw-marriott/travel.mi" },
        { name: "Hyatt Regency", href: "https://www.hyatt.com" },
        { name: "Acid Moons", href: "https://acidmoons.com" },
        { name: "Mark Wiens", href: "https://www.youtube.com/@markwiens" },
        { name: "The Kin Hotel", href: "https://thekinhotel.com" },
        { name: "Sony", href: "https://www.sony.com" },
        { name: "Nikon", href: "https://www.nikon.com" },
        { name: "Canon", href: "https://www.canon.com" },
      ].map((b) => (
        <a
          key={b.name}
          href={b.href}
          target="_blank"
          rel="noopener noreferrer"
          title={`Visit ${b.name}`}
          className="group flex flex-col items-center gap-2.5 cursor-pointer no-underline shrink-0"
        >
          <div className="relative flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 aspect-square rounded-2xl bg-white/[0.04] border border-white/10 p-3 transition-all duration-300 group-hover:scale-105 group-hover:border-[var(--y)] group-hover:bg-white/[0.08] group-hover:shadow-[0_0_20px_rgba(255,200,0,0.25)]">
            <span
              className="text-white/60 group-hover:text-[var(--y)] transition-colors"
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 800,
                fontSize: 18,
                letterSpacing: "0.15em",
              }}
            >
              {b.name.charAt(0)}
            </span>
          </div>
          <div className="flex items-center justify-center px-3 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 group-hover:border-[var(--y)] group-hover:shadow-[0_0_12px_var(--y)] transition-all duration-300 max-w-[140px]">
            <span
              className="text-white/80 group-hover:text-[var(--y)] transition-colors duration-200 text-center"
              style={{
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 10,
                letterSpacing: "0.14em",
                whiteSpace: "nowrap",
                textTransform: "uppercase",
              }}
            >
              {b.name}
            </span>
          </div>
        </a>
      ));

  return (
    <section
      className="relative col-span-6 my-2 flex flex-col justify-center overflow-hidden py-4 lg:col-span-12 lg:row-span-1"
    >
      {/* Header bento tile */}
      <div className="flex items-center justify-center mb-6 px-2">
        <div className="w-full max-w-md flex items-center justify-center gap-3 bg-black/80 backdrop-blur-md px-6 py-3 rounded-2xl border-2 border-white/20 shadow-xl group hover:border-[var(--y)] hover:shadow-[0_0_20px_var(--y)] transition-all duration-300">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--y)] animate-pulse" />
          <span
            className="mono-label font-extrabold text-xs sm:text-sm tracking-[0.25em] text-[var(--y)] uppercase"
          >
            Brands & Clients
          </span>
        </div>
      </div>

      <LogoLoop
        logos={logos}
        speed={30}
        direction="left"
        logoHeight={160}
        gap={40}
        scaleOnHover={false}
        fadeOut
        fadeOutColor="transparent"
        ariaLabel="Companies and brands worked with"
        useCustomRender
        pauseOnHover
      />
    </section>
  );
}


function GalleryTile({
  folders,
}: {
  folders: { cover: string; label: string; images: { src: string; alt?: string; caption?: string }[] }[];
}) {
  return (
    <section
      id="gallery"
      className="tile col-span-6 flex flex-col p-4 sm:p-6 md:min-h-[560px] lg:col-span-9 lg:row-span-4 lg:min-h-[820px]"
      style={{
        background: "#f2ead6",
      }}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="display" style={{ fontSize: "clamp(2rem, 5vw, 4rem)" }}>
          TAP<span style={{ color: "var(--teal)" }}>·</span>
          <span
            style={{
              fontFamily: "var(--font-serif)",
              fontStyle: "italic",
              textTransform: "none",
              fontWeight: 400,
              color: "var(--orange)",
            }}
          >
            a reel
          </span>
        </h2>
      </div>

      <div className="mt-5 flex-1 overflow-hidden">
        <Deferred className="h-full" minHeight={200}>
          <MagneticCarousel folders={folders} />
        </Deferred>
      </div>
    </section>
  );
}

function ReelThumbs({
  localFeaturedReels,
  localVerticalCuts,
}: {
  localFeaturedReels?: { id?: string; title?: string; tag?: string; src?: string; videoSrc?: string; poster?: string; youtubeUrl?: string; youtubeId?: string }[];
  localVerticalCuts?: { id?: string; title?: string; tag?: string; src?: string; videoSrc?: string; poster?: string; youtubeUrl?: string; youtubeId?: string }[];
}) {
  const [selectedVideo, setSelectedVideo] = useState<{ id: string; title: string; youtubeId: string } | null>(null);

  const fallbackReels: {
    n: string;
    youtubeId?: string;
    youtubeUrl?: string;
    src: string;
    label: string;
  }[] = [
    { n: "01", youtubeId: "ZAEffIrUddo", src: "https://img.youtube.com/vi/ZAEffIrUddo/maxresdefault.jpg", label: "PORTRAIT STUDY" },
    { n: "02", youtubeId: "Zlk9RT2I3Mo", src: "https://img.youtube.com/vi/Zlk9RT2I3Mo/maxresdefault.jpg", label: "NEW REEL" },
    { n: "03", youtubeId: "DJh0kUREaas", src: "https://img.youtube.com/vi/DJh0kUREaas/maxresdefault.jpg", label: "LATEST REEL" },
    { n: "04", youtubeId: "1NqU4Iyeb18", src: "https://img.youtube.com/vi/1NqU4Iyeb18/maxresdefault.jpg", label: "BEHIND SET" },
  ];

  const sourceData = (localFeaturedReels && localFeaturedReels.length > 0)
    ? localFeaturedReels
    : (localVerticalCuts && localVerticalCuts.length > 0)
    ? localVerticalCuts
    : null;

  const reels = sourceData
    ? sourceData.map((v, i) => {
        const rawYtId = getYouTubeId(v.youtubeUrl || v.youtubeId || v.videoSrc || v.src);
        const ytId = rawYtId || undefined;
        const ytUrl = v.youtubeUrl || v.videoSrc || v.src;
        const fallbackImg = fallbackReels[i % fallbackReels.length]!.src;
        return {
          n: String(i + 1).padStart(2, "0"),
          youtubeId: ytId,
          youtubeUrl: ytUrl,
          src: (ytId ? getYouTubeThumbnail(ytId) : null) || v.poster || v.src || fallbackImg,
          label: (v.title || `REEL ${i + 1}`).toUpperCase(),
        };
      })
    : fallbackReels;

  return (
    <>
      {reels.map((reel) => (
        <div
          key={reel.n}
          onClick={() => {
            if (reel.youtubeId) {
              setSelectedVideo({ id: reel.n, title: reel.label, youtubeId: reel.youtubeId });
            } else if (reel.youtubeUrl) {
              window.open(reel.youtubeUrl, "_blank", "noopener,noreferrer");
            }
          }}
          className="cursor-target group relative col-span-3 cursor-pointer overflow-hidden border-[3px] md:col-span-3 lg:col-span-3 lg:row-span-1"
          style={{
            borderColor: "var(--ink)",
            boxShadow: "5px 5px 0 var(--ink)",
            background: "var(--ink)",
            aspectRatio: "16 / 9",
          }}
        >
          <img
            src={reel.src}
            alt={`${reel.label} thumbnail`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            style={{ display: "block" }}
          />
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
      </div>
    ))}

      {selectedVideo && (
        <YouTubeLightbox
          title={selectedVideo.title}
          youtubeId={selectedVideo.youtubeId}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </>
  );
}

function YouTubeLightbox({
  title,
  youtubeId,
  onClose,
}: {
  title: string;
  youtubeId: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(20,20,20,0.94)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: "min(90vw, 1000px)",
          aspectRatio: "16 / 9",
          background: "var(--ink)",
          border: "3px solid var(--y)",
          boxShadow: "8px 8px 0 var(--orange)",
        }}
      >
        <iframe
          src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{ width: "100%", height: "100%", border: "none" }}
        />

        <button
          onClick={onClose}
          className="cursor-target"
          style={{
            position: "absolute",
            right: -14,
            top: -14,
            width: 44,
            height: 44,
            background: "var(--y)",
            border: "3px solid var(--ink)",
            boxShadow: "4px 4px 0 var(--ink)",
            fontFamily: "var(--font-mono)",
            fontWeight: 700,
            fontSize: 18,
            color: "var(--ink)",
            cursor: "pointer",
          }}
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>,
    document.body
  );
}

const GRADES = [
  {
    n: "01",
    label: "WARM DUSK",
    before:
      "https://images.unsplash.com/photo-1500043357865-c6b8827edf10?w=1200&auto=format&fit=crop&sat=-100",
    after:
      "https://images.unsplash.com/photo-1500043357865-c6b8827edf10?w=1200&auto=format&fit=crop",
  },
  {
    n: "02",
    label: "TEAL & ORANGE",
    before:
      "https://images.unsplash.com/photo-1519638831568-d9897f54ed69?w=1200&auto=format&fit=crop&sat=-100",
    after:
      "https://images.unsplash.com/photo-1519638831568-d9897f54ed69?w=1200&auto=format&fit=crop",
  },
  {
    n: "03",
    label: "MOODY FILM",
    before:
      "https://images.unsplash.com/photo-1502303756781-9b2775b64143?w=1200&auto=format&fit=crop&sat=-100",
    after:
      "https://images.unsplash.com/photo-1502303756781-9b2775b64143?w=1200&auto=format&fit=crop",
  },
];

function BeforeAfter({
  before,
  after,
  n,
  label,
}: {
  before: string;
  after: string;
  n: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState(50); // 0..100
  const dragging = useRef(false);

  const setFromClientX = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  };

  return (
    <div
      ref={ref}
      className="cursor-target relative select-none overflow-hidden"
      style={{
        aspectRatio: "16 / 9",
        border: "3px solid var(--ink)",
        boxShadow: "6px 6px 0 var(--ink)",
        background: "var(--ink)",
        touchAction: "none",
        cursor: "ew-resize",
      }}
      onPointerDown={(e) => {
        dragging.current = true;
        (e.target as Element).setPointerCapture?.(e.pointerId);
        setFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging.current) setFromClientX(e.clientX);
      }}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      {/* AFTER (full) */}
      <img
        src={after}
        alt={`${label} after grade`}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        loading="lazy"
      />
      {/* BEFORE (clipped) */}
      <img
        src={before}
        alt={`${label} before grade`}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        loading="lazy"
      />

      {/* Divider + handle */}
      <div
        className="absolute inset-y-0 pointer-events-none"
        style={{ left: `${pos}%`, width: 3, background: "var(--y)", transform: "translateX(-50%)" }}
      />
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{
          left: `${pos}%`,
          top: "50%",
          width: 34,
          height: 34,
          transform: "translate(-50%, -50%)",
          background: "var(--y)",
          border: "3px solid var(--ink)",
          boxShadow: "3px 3px 0 var(--ink)",
          fontFamily: "var(--font-mono)",
          fontWeight: 700,
          fontSize: 14,
          color: "var(--ink)",
        }}
      >
        ‹›
      </div>

      {/* Labels */}
      <span
        className="mono-label absolute left-2 top-2"
        style={{
          background: "var(--teal)",
          border: "2px solid var(--ink)",
          padding: "2px 6px",
          fontSize: 10,
        }}
      >
        BEFORE
      </span>
      <span
        className="mono-label absolute right-2 top-2"
        style={{
          background: "var(--y)",
          border: "2px solid var(--ink)",
          padding: "2px 6px",
          fontSize: 10,
        }}
      >
        AFTER
      </span>
    </div>
  );
}

function GradeTiles({ localGradeTiles }: { localGradeTiles?: { n: string; label: string; before: string; after: string }[] }) {
  const grades = (localGradeTiles && localGradeTiles.length > 0) ? localGradeTiles : GRADES;

  return (
    <>
      {grades.map((g, i) => (
        <section
          key={g.n}
          id={i === 0 ? "grade" : undefined}
          className="tile col-span-6 p-3 md:col-span-2 lg:col-span-4 lg:row-span-1"
          style={{
            background: i % 2 === 0 ? "var(--teal)" : "var(--orange)",
            color: "var(--ink)",
          }}
        >
          <div className="mb-2 flex items-center justify-end">
            <span
              className="sticker"
              style={{ background: "var(--ink)", color: "var(--y)", fontSize: 9 }}
            >
              DRAG ↔
            </span>
          </div>
          <BeforeAfter {...g} />
        </section>
      ))}
    </>
  );
}

/* ---------------- Films (vertical poster wall) ---------------- */

const FILMS: { id: string; title: string; tag: string; src?: string; poster?: string; youtubeId?: string }[] = [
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

function FilmsTile({
  localVerticalCuts,
}: {
  localVerticalCuts?: { id: string; title: string; tag?: string; src?: string; videoSrc?: string; poster?: string; youtubeUrl?: string; youtubeId?: string }[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const items: { id: string; title: string; tag: string; src?: string; poster?: string; videoSrc?: string; youtubeId?: string; youtubeUrl?: string }[] =
    (localVerticalCuts && localVerticalCuts.length > 0)
      ? localVerticalCuts.map((v) => {
          const ytId = getYouTubeId(v.youtubeUrl || v.youtubeId || v.videoSrc || v.src) || undefined;
          return {
            id: v.id,
            title: v.title,
            tag: v.tag || "VERTICAL CUT",
            src: v.videoSrc || v.src,
            poster: v.poster || (ytId ? getYouTubeThumbnail(ytId) || undefined : v.src),
            videoSrc: v.videoSrc || v.src,
            youtubeId: ytId,
            youtubeUrl: v.youtubeUrl,
          };
        })
      : FILMS.map((f) => ({
          ...f,
          videoSrc: f.src,
        }));

  return (
    <>
      <section
        id="films"
        className="tile col-span-6 p-5 sm:p-6 lg:col-span-12 lg:row-span-2"
        style={{
          background: "var(--teal)",
          color: "var(--ink)",
        }}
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

      {openIdx !== null && (
        <FilmLightbox film={items[openIdx]!} onClose={() => setOpenIdx(null)} />
      )}
    </>
  );
}

function FilmLightbox({
  film,
  onClose,
}: {
  film: { id: string; title: string; tag: string; src?: string; youtubeId?: string; youtubeUrl?: string };
  onClose: () => void;
}) {
  const ytId = film.youtubeId || getYouTubeId(film.youtubeUrl || film.src);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(20,20,20,0.94)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          height: "min(90vh, 900px)",
          aspectRatio: "9 / 16",
          background: "var(--ink)",
          border: "3px solid var(--y)",
          boxShadow: "8px 8px 0 var(--orange)",
        }}
      >
        {ytId ? (
          <iframe
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`}
            title={film.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        ) : film.src ? (
          <video
            src={film.src}
            controls
            autoPlay
            playsInline
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              color: "var(--canvas)",
              padding: 24,
              textAlign: "center",
            }}
          >
            <div className="display" style={{ fontSize: 96, color: "var(--y)", lineHeight: 1 }}>
              {film.id}
            </div>
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontStyle: "italic",
                fontSize: 22,
              }}
            >
              {film.title}
            </div>
            <span
              className="mono-label"
              style={{
                background: "var(--y)",
                color: "var(--ink)",
                border: "2px solid var(--y)",
                padding: "4px 8px",
              }}
            >
              VIDEO PENDING · DRIVE LINK
            </span>
          </div>
        )}

        <button
          onClick={onClose}
          className="cursor-target"
          style={{
            position: "absolute",
            right: -14,
            top: -14,
            width: 44,
            height: 44,
            background: "var(--y)",
            border: "3px solid var(--ink)",
            boxShadow: "4px 4px 0 var(--ink)",
            fontFamily: "var(--font-mono)",
            fontWeight: 700,
            fontSize: 18,
            color: "var(--ink)",
            cursor: "pointer",
          }}
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>,
    document.body,
  );
}

const FRAMES_PHOTOS: Record<string, string[]> = {
  "Travel & Landscape": [
    "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=1200&auto=format&fit=crop",
  ],
  "Street & Documentary": [
    "https://images.unsplash.com/photo-1519638831568-d9897f54ed69?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1517263904808-5dc91e3e7044?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1473187983305-f615310e7daa?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1444723121867-7a241cacace9?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1502827813-e00e1a10be09?w=1200&auto=format&fit=crop",
  ],
  "Cinematic Stills": [
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1512070679279-8988d32161be?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1524712245354-2c4e5e7121c0?w=1200&auto=format&fit=crop",
  ],
  "Behind the Scenes": [
    "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1520549233664-03f65c1d1327?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1533228876829-65c94e7b5025?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1585951237318-9ea5e175b891?w=1200&auto=format&fit=crop",
  ],
};

const FRAMES_RING_IMAGES = [
  ...WORK.map((w) => w.src as unknown as string),
  ...Object.values(FRAMES_PHOTOS).flat(),
];

interface CinematicCutItem {
  id?: string;
  title?: string;
  tag?: string;
  youtubeUrl?: string;
  videoSrc?: string;
}

function FramesTile({
  localGalleryImages,
  localRealEstateVideo,
  localCinematicCuts,
}: {
  localGalleryImages?: string[];
  localRealEstateVideo?: string;
  localCinematicCuts?: CinematicCutItem[];
}) {
  const rawImages = (localGalleryImages && localGalleryImages.length > 0)
    ? localGalleryImages
    : FRAMES_RING_IMAGES;

  // The CSSSlider lazy-loads slides (only mounting ±2 around the current index
  // and prefetching a few more ahead), so all images can be passed through
  // without the blank-tile / download-stall issue.
  const slides: RippleSlide[] = rawImages.map((img) => ({
    title: "",
    description: "",
    image: img,
  }));

  const fallbackCuts: CinematicCutItem[] = [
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

  const cuts = (localCinematicCuts && localCinematicCuts.length > 0)
    ? localCinematicCuts
    : fallbackCuts;

  const [activeCutIdx, setActiveCutIdx] = useState(0);
  const [cutPlaying, setCutPlaying] = useState(false);
  const device = useDevice();

  const currentCut = cuts[activeCutIdx % cuts.length] || cuts[0];
  const horizontalVideo = currentCut?.youtubeUrl || currentCut?.videoSrc || localRealEstateVideo || "/real_estate/Real Estate.mp4";
  const cinematicYtId = getYouTubeId(horizontalVideo);
  const { containerRef, videoRef } = useViewportVideo({ rootMargin: "300px", autoPlayWhenInView: true });

  // Desktop keeps the ambient autoplaying embed; touch devices (where iOS blocks
  // iframe autoplay anyway, and every live embed costs battery) get
  // thumbnail-first with an explicit tap to play.
  const autoEmbed = !device.hydrating && device.isDesktop && !isIOS();
  const showEmbed = autoEmbed || cutPlaying;

  useEffect(() => {
    setCutPlaying(false);
  }, [activeCutIdx]);

  useEffect(() => {
    const v = videoRef.current;
    if (!cinematicYtId && v) {
      v.defaultMuted = true;
      v.muted = true;
      v.setAttribute("muted", "");
    }
  }, [horizontalVideo, cinematicYtId, videoRef]);


  return (
    <>
      {/* Left Tile: Ripple Displacement Slider (Photo Section) */}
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

      {/* Right Tile: Horizontal Video Player Bento Tile (Cinematic Cut) */}
      <section
        ref={containerRef}
        className="tile relative col-span-6 flex min-h-[380px] flex-col justify-between overflow-hidden p-4 md:col-span-3 md:min-h-[420px] lg:col-span-6 lg:row-span-3 lg:min-h-[500px]"
        style={{
          background: "var(--teal)",
          border: "3px solid var(--ink)",
          boxShadow: "6px 6px 0 var(--ink)",
        }}
      >
        <div className="flex items-center justify-between z-10 mb-2">
          <span className="mono-label bg-black text-white px-2 py-1 text-xs">
            ★ CINEMATIC CUT
          </span>
          <span className="mono-label text-xs font-bold" style={{ color: "var(--ink)" }}>
            // {currentCut?.tag || "16:9 FEATURE"}
          </span>
        </div>

        {/* Video Frame */}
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
                key={cinematicYtId}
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
                <img
                  src={getYouTubeThumbnail(cinematicYtId) || ""}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span
                  className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-[3px] transition-transform group-active:scale-95"
                  style={{ background: "var(--y)", borderColor: "var(--ink)", color: "var(--ink)" }}
                >
                  <Play size={26} fill="currentColor" />
                </span>
              </button>
            )
          ) : (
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
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 z-10">
          <p className="font-bold text-sm" style={{ color: "var(--ink)" }}>
            {currentCut?.title || "Direction & Colour Grading"}
          </p>
          <div className="flex items-center gap-2">
            {cuts.length > 1 && (
              <div className="flex items-center gap-1">
                {cuts.map((c, idx) => (
                  <button
                    key={c.id || idx}
                    type="button"
                    onClick={() => setActiveCutIdx(idx)}
                    className="cursor-pointer font-mono font-bold text-xs px-2 py-0.5 border-2 transition-all"
                    style={{
                      background: activeCutIdx === idx ? "var(--y)" : "var(--ink)",
                      color: activeCutIdx === idx ? "var(--ink)" : "#fff",
                      borderColor: "var(--ink)",
                      boxShadow: activeCutIdx === idx ? "2px 2px 0 var(--ink)" : "none",
                    }}
                    title={c.title || `Cut ${idx + 1}`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            )}
            <span className="sticker" style={{ background: "var(--y)", color: "var(--ink)", fontSize: 10 }}>
              PLAYING
            </span>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------------- Inquiry ---------------- */

const inquirySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Max 100 characters"),
  email: z.string().trim().email("Invalid email").max(255, "Max 255 characters"),
  projectType: z.enum(["Photography", "Videography", "Video Editing", "Colour Grading", "Other"]),
  eventDate: z.string().max(20).optional().or(z.literal("")),
  budget: z.enum(["<₹25k", "₹25–75k", "₹75k–2L", "2L+", "Not sure"]),
  message: z.string().trim().min(1, "Message is required").max(1000, "Max 1000 characters"),
});

type InquiryForm = z.infer<typeof inquirySchema>;

function ContactTile() {
  const [form, setForm] = useState<InquiryForm>({
    name: "",
    email: "",
    projectType: "Photography",
    eventDate: "",
    budget: "Not sure",
    message: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryForm, string>>>({});
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const EMAIL_ADDRESS = "Nandannabodit.work@gmail.com";

  const set = <K extends keyof InquiryForm>(k: K, v: InquiryForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const copyEmail = () => {
    navigator.clipboard.writeText(EMAIL_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = inquirySchema.safeParse(form);
    if (!parsed.success) {
      const errs: Partial<Record<keyof InquiryForm, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof InquiryForm;
        if (!errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    setTimeout(() => setIsSubmitting(false), 4000);

    const d = parsed.data;
    const subject = `Inquiry · ${d.projectType} · ${d.name}`;
    const body = [
      `Name: ${d.name}`,
      `Email: ${d.email}`,
      `Project type: ${d.projectType}`,
      d.eventDate ? `Date: ${d.eventDate}` : null,
      `Budget: ${d.budget}`,
      "",
      "Brief:",
      d.message,
    ]
      .filter(Boolean)
      .join("\n");
    window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    background: "var(--canvas)",
    color: "var(--ink)",
    border: "3px solid var(--y)",
    padding: "10px 12px",
    fontFamily: "var(--font-mono)",
    fontSize: 14,
    outline: "none",
  };
  const labelStyle: React.CSSProperties = {
    display: "block",
    marginBottom: 6,
    color: "var(--y)",
  };
  const errStyle: React.CSSProperties = {
    color: "var(--orange)",
    fontFamily: "var(--font-mono)",
    fontSize: 11,
    marginTop: 4,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
  };

  return (
    <section
      id="contact"
      className="tile col-span-6 p-5 sm:p-8 lg:col-span-12 lg:row-span-2"
      style={{
        background: "var(--ink)",
        color: "var(--canvas)",
      }}
    >
      <div
        className="grid gap-8"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "start" }}
      >
        {/* Left · pitch & direct contact */}
        <div className="flex flex-col justify-between h-full space-y-6">
          <div>
            <h3
              className="display mt-1"
              style={{ fontSize: "clamp(2rem, 3.6vw, 3.2rem)", color: "var(--canvas)", lineHeight: 1.1 }}
            >
              LET'S MAKE
              <br />
              <span
                style={{
                  fontFamily: "var(--font-serif)",
                  fontStyle: "italic",
                  fontWeight: 400,
                  textTransform: "none",
                  color: "var(--orange)",
                }}
              >
                something honest.
              </span>
            </h3>
            <p
              className="mt-4 text-sm sm:text-base"
              style={{
                fontFamily: "var(--font-serif)",
                fontStyle: "italic",
                color: "var(--canvas)",
                opacity: 0.85,
                maxWidth: 440,
                lineHeight: 1.6,
              }}
            >
              Photography, videography, editing and colour grading.
              Tell me about the shoot — the mood, the frame, the deadline —
              and I'll come back within 48 hours.
            </p>
          </div>

          {/* Direct contact info card */}
          <div className="p-4 rounded-xl border border-white/20 bg-black/40 backdrop-blur-md space-y-3 max-w-md">
            <div className="flex items-center justify-between gap-2">
              <span className="mono-label text-[11px] text-[var(--y)] font-bold uppercase tracking-wider">
                ✦ Direct Contact
              </span>
              <span className="text-[10px] mono-label text-white/50 bg-white/10 px-2 py-0.5 rounded-full">
                Responds &lt; 48h
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 bg-black/60 p-2.5 rounded-lg border border-white/10">
              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="mono-label text-xs sm:text-sm font-bold text-white hover:text-[var(--y)] transition-colors truncate"
              >
                {EMAIL_ADDRESS}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="px-2.5 py-1 text-[11px] mono-label font-bold rounded bg-[var(--y)] text-[var(--ink)] hover:scale-105 active:scale-95 transition-all shrink-0"
              >
                {copied ? "COPIED! ✓" : "COPY"}
              </button>
            </div>
          </div>
        </div>

        {/* Right · form */}
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
            <div>
              <label className="mono-label" style={labelStyle}>NAME</label>
              <input
                type="text"
                value={form.name}
                maxLength={100}
                onChange={(e) => set("name", e.target.value)}
                className="cursor-target"
                style={fieldStyle}
                placeholder="Your name"
              />
              {errors.name && <div style={errStyle}>{errors.name}</div>}
            </div>
            <div>
              <label className="mono-label" style={labelStyle}>EMAIL</label>
              <input
                type="email"
                value={form.email}
                maxLength={255}
                onChange={(e) => set("email", e.target.value)}
                className="cursor-target"
                style={fieldStyle}
                placeholder="you@studio.com"
              />
              {errors.email && <div style={errStyle}>{errors.email}</div>}
            </div>
          </div>

          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
            <div>
              <label className="mono-label" style={labelStyle}>PROJECT TYPE</label>
              <select
                value={form.projectType}
                onChange={(e) => set("projectType", e.target.value as InquiryForm["projectType"])}
                className="cursor-target"
                style={fieldStyle}
              >
                <option>Photography</option>
                <option>Videography</option>
                <option>Video Editing</option>
                <option>Colour Grading</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="mono-label" style={labelStyle}>SHOOT DATE (OPTIONAL)</label>
              <input
                type="date"
                value={form.eventDate ?? ""}
                onChange={(e) => set("eventDate", e.target.value)}
                className="cursor-target"
                style={fieldStyle}
              />
            </div>
          </div>

          <div>
            <label className="mono-label" style={labelStyle}>BUDGET</label>
            <select
              value={form.budget}
              onChange={(e) => set("budget", e.target.value as InquiryForm["budget"])}
              className="cursor-target"
              style={fieldStyle}
            >
              <option value="<₹25k">Under ₹25,000</option>
              <option value="₹25–75k">₹25,000 – ₹75,000</option>
              <option value="₹75k–2L">₹75,000 – ₹2,00,000</option>
              <option value="2L+">₹2,00,000+</option>
              <option value="Not sure">Not sure yet</option>
            </select>
          </div>

          <div>
            <label className="mono-label" style={labelStyle}>BRIEF</label>
            <textarea
              value={form.message}
              maxLength={1000}
              rows={4}
              onChange={(e) => set("message", e.target.value)}
              className="cursor-target"
              style={{ ...fieldStyle, resize: "vertical", minHeight: 110 }}
              placeholder="Dates, location, references, deliverables…"
            />
            {errors.message && <div style={errStyle}>{errors.message}</div>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="mono-label text-xs" style={{ color: "var(--canvas)", opacity: 0.6 }}>
              {form.message.length} / 1000
            </div>
            <div className="flex items-center gap-3">
              {isSubmitting && (
                <span className="mono-label text-xs text-[var(--y)] animate-pulse">
                  Opening mail app…
                </span>
              )}
              <button
                type="submit"
                className="brut-btn cursor-target"
                style={{
                  background: "var(--y)",
                  color: "var(--ink)",
                  boxShadow: "4px 4px 0 var(--orange)",
                  border: "3px solid var(--y)",
                  padding: "12px 24px",
                  fontFamily: "var(--font-mono)",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                SEND INQUIRY ↗
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}


