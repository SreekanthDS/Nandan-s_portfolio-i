import { lazy } from "react";
import type { MagneticFolder } from "@/types/portfolio";
import { Deferred } from "./Deferred";

const MagneticCarousel = lazy(() => import("@/components/MagneticCarousel"));

export function GalleryTile({ folders }: { folders: MagneticFolder[] }) {
  return (
    <section
      id="gallery"
      className="tile col-span-6 flex flex-col p-4 sm:p-6 md:min-h-[560px] lg:col-span-9 lg:row-span-4 lg:min-h-[820px]"
      style={{ background: "#f2ead6" }}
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
