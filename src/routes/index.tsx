import { createFileRoute } from "@tanstack/react-router";
import { Suspense, lazy } from "react";

import mediaManifestJson from "@/assets/media-manifest.json";
import NotchNavbar from "@/components/NotchNavbar";
import Preloader from "@/components/Preloader";
import { ContactTile } from "@/components/portfolio/ContactTile";
import { FilmsTile } from "@/components/portfolio/FilmsTile";
import { FramesTile } from "@/components/portfolio/FramesTile";
import { GalleryTile } from "@/components/portfolio/GalleryTile";
import { GradeTiles } from "@/components/portfolio/GradeTiles";
import { HeroTile } from "@/components/portfolio/HeroTile";
import { LogoStrip } from "@/components/portfolio/LogoStrip";
import { ReelThumbs } from "@/components/portfolio/ReelThumbs";
import { getYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";
import type { MediaManifest } from "@/types/portfolio";

const FluidMorphBg = lazy(() =>
  import("@/components/FluidMorphBg").then((m) => ({ default: m.FluidMorphBg })),
);

const mediaManifest = mediaManifestJson as MediaManifest;

const HERO_POSTER = getYouTubeThumbnail(getYouTubeId(mediaManifest.heroVideoUrl || "") || "") || "";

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
      { rel: "preconnect", href: "https://img.youtube.com" },
      ...(HERO_POSTER ? [{ rel: "preload", as: "image", href: HERO_POSTER }] : []),
    ],
  }),
  component: BentoHome,
});

function BentoHome() {
  const heroVideoSrc = mediaManifest.heroVideoUrl;
  const cinematicVideoSrc = mediaManifest.cinematicVideoUrl;

  return (
    <main
      className="grain-editorial relative min-h-[100dvh]"
      style={{
        background: "transparent",
        color: "var(--ink)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <Preloader isLoading={false} />
      <Suspense fallback={null}>
        <FluidMorphBg className="pointer-events-none fixed inset-0 -z-10" />
      </Suspense>
      <NotchNavbar />
      <div className="px-3 pb-8 pt-[calc(5rem+env(safe-area-inset-top))] sm:px-6 sm:pt-[calc(6rem+env(safe-area-inset-top))] lg:px-8">
        <div className="mx-auto grid max-w-[1400px] auto-rows-auto grid-cols-6 gap-4 sm:gap-5 lg:grid-cols-12">
          <HeroTile heroVideoSrc={heroVideoSrc} />
          <LogoStrip localLogos={mediaManifest.logos} />
          <GalleryTile folders={mediaManifest.magneticReels ?? []} />
          <ReelThumbs
            localFeaturedReels={mediaManifest.featuredReels}
            localVerticalCuts={mediaManifest.verticalCuts}
          />
          <GradeTiles localGradeTiles={mediaManifest.grades} />
          <FilmsTile localVerticalCuts={mediaManifest.verticalCuts} />
          <FramesTile
            localGalleryImages={mediaManifest.photos}
            localCinematicCuts={mediaManifest.cinematicCuts}
            localRealEstateVideo={cinematicVideoSrc}
          />
          <ContactTile />
        </div>
      </div>
    </main>
  );
}
