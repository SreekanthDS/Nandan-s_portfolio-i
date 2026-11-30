import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { YouTubeThumb } from "@/components/YouTubeThumb";
import { MediaLightbox, type LightboxSlide } from "@/components/portfolio/MediaLightbox";
import { useDevice } from "@/lib/performance";
import { getYouTubeId } from "@/lib/youtube";
import type { MagneticFolder, MagneticImage } from "@/types/portfolio";

export type { MagneticFolder, MagneticImage };

type Props = {
  folders: MagneticFolder[];
  gap?: number;
  influence?: number;
  aspectRatio?: number;
  hoverScale?: number;
};

export default function MagneticCarousel({
  folders,
  gap = 14,
  influence = 200,
  aspectRatio = 9 / 26,
  hoverScale = 1.5,
}: Props) {
  const items = useMemo(() => folders ?? [], [folders]);
  const count = items.length;
  const device = useDevice();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [openFolder, setOpenFolder] = useState<number | null>(null);

  const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const targetRef = useRef<number[]>(items.map(() => 0));
  const curRef = useRef<number[]>(items.map(() => 0));
  const hoveredRef = useRef(-1);
  const loopRef = useRef<number>(0);

  const applyCardSizes = useCallback(() => {
    const { w, h } = sizeRef.current;
    const n = Math.max(count, 1);
    const availW = Math.max(0, w - gap * (n - 1));
    const collapsedWidth = availW > 0 ? availW / n : 0;
    const bump = collapsedWidth * (hoverScale - 1);
    const minWidth = collapsedWidth * 0.5;
    const factors = curRef.current;
    const totalExtra = factors.reduce((s, f) => s + (f ?? 0) * bump, 0);

    let nextHovered = -1;
    let maxF = 0.35;

    for (let i = 0; i < count; i++) {
      const card = cardRefs.current[i];
      const f = factors[i] ?? 0;
      if (f > maxF) {
        maxF = f;
        nextHovered = i;
      }
      if (!card || collapsedWidth <= 0) continue;

      const extra = bump * f;
      const shrink = n > 1 ? (totalExtra - extra) / (n - 1) : 0;
      const width = Math.max(minWidth, collapsedWidth + extra - shrink);
      const rawH = width / aspectRatio;
      const height = h > 0 ? Math.max(Math.min(rawH, h), h * 0.86) : rawH;

      card.style.width = `${width}px`;
      card.style.height = `${height}px`;
      card.style.boxShadow = f > 0.05 ? "6px 6px 0 var(--ink)" : "3px 3px 0 var(--ink)";
    }

    if (nextHovered !== hoveredRef.current) {
      hoveredRef.current = nextHovered;
      setHoveredIndex(nextHovered);
    }
  }, [aspectRatio, count, gap, hoverScale]);

  useEffect(() => {
    targetRef.current = items.map(() => 0);
    curRef.current = items.map(() => 0);
    hoveredRef.current = -1;
    setHoveredIndex(-1);
    applyCardSizes();
  }, [count, items, applyCardSizes]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      sizeRef.current = { w: el.clientWidth, h: el.clientHeight };
      applyCardSizes();
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [applyCardSizes]);

  useEffect(
    () => () => {
      if (loopRef.current) cancelAnimationFrame(loopRef.current);
    },
    [],
  );

  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === hoveredIndex) {
        v.play().catch(() => {});
      } else {
        v.pause();
        try {
          v.currentTime = 0;
        } catch {
          /* noop */
        }
      }
    });
  }, [hoveredIndex]);

  const startLoop = () => {
    if (loopRef.current) return;
    const step = () => {
      const tgt = targetRef.current;
      const cur = curRef.current;
      let moving = false;
      for (let i = 0; i < cur.length; i++) {
        const d = (tgt[i] ?? 0) - cur[i];
        if (Math.abs(d) > 0.001) {
          cur[i] += d * 0.2;
          moving = true;
        } else {
          cur[i] = tgt[i] ?? 0;
        }
      }
      applyCardSizes();
      loopRef.current = moving ? requestAnimationFrame(step) : 0;
    };
    loopRef.current = requestAnimationFrame(step);
  };

  const setTargetFromCursor = (clientX: number) => {
    const el = containerRef.current;
    if (!el || count === 0) return;
    const rect = el.getBoundingClientRect();
    const cx = clientX - rect.left;
    const availW = Math.max(0, rect.width - gap * (count - 1));
    const collapsedWidth = availW / count;
    const totalBase = count * collapsedWidth + (count - 1) * gap;
    const startX = (rect.width - totalBase) / 2;

    targetRef.current = items.map((_, i) => {
      const center = startX + i * (collapsedWidth + gap) + collapsedWidth / 2;
      const dist = Math.abs(cx - center);
      const f = Math.max(0, 1 - dist / influence);
      return f * f * (3 - 2 * f);
    });
    startLoop();
  };

  const onLeave = () => {
    targetRef.current = items.map(() => 0);
    startLoop();
  };

  const lightboxItems: LightboxSlide[] = items.map((folder) => {
    const firstImg = folder.images?.[0];
    return {
      title: folder.label,
      src: firstImg?.src || folder.cover,
      alt: firstImg?.alt || folder.label,
      videoSrc: folder.videoSrc || firstImg?.videoSrc,
      youtubeUrl: folder.youtubeUrl || firstImg?.youtubeUrl,
      youtubeId: folder.youtubeId || firstImg?.youtubeId,
    };
  });

  const isMobile = !device.hydrating && device.isPhone;

  if (isMobile) {
    return (
      <>
        <div
          ref={containerRef}
          className="hide-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-2"
          style={{ width: "100%", scrollBehavior: "smooth", WebkitOverflowScrolling: "touch" }}
        >
          {items.map((folder, i) => {
            const ytId = getYouTubeId(
              folder.youtubeUrl ||
                folder.youtubeId ||
                folder.images?.[0]?.youtubeUrl ||
                folder.images?.[0]?.youtubeId,
            );

            return (
              <button
                key={folder.label || i}
                type="button"
                className="cursor-target group relative h-[190px] w-[72%] shrink-0 snap-center cursor-pointer overflow-hidden border-[3px] border-[var(--ink)] p-0 text-left"
                onClick={() => setOpenFolder(i)}
                aria-label={`Open ${folder.label}`}
                style={{
                  boxShadow: "4px 4px 0 var(--ink)",
                  background: "#000",
                  borderRadius: "4px",
                }}
              >
                {ytId ? (
                  <YouTubeThumb
                    youtubeId={ytId}
                    alt={folder.label}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : folder.videoSrc ? (
                  <video
                    src={`${folder.videoSrc}#t=0.001`}
                    muted
                    loop
                    playsInline
                    preload="none"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={folder.cover}
                    alt={folder.label}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
                <div
                  className="absolute bottom-3 left-3 border border-white/20 bg-black/85 px-3 py-1 text-xs font-bold tracking-wider text-[var(--y)]"
                  style={{ fontFamily: "var(--font-mono)", textTransform: "uppercase" }}
                >
                  {folder.label}
                </div>
              </button>
            );
          })}
        </div>

        {openFolder !== null && (
          <MediaLightbox
            items={lightboxItems}
            initialIndex={openFolder}
            aspectRatio="16 / 9"
            onClose={() => setOpenFolder(null)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div
        ref={containerRef}
        onMouseMove={(e) => setTargetFromCursor(e.clientX)}
        onMouseLeave={onLeave}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap,
          width: "100%",
          height: "100%",
        }}
      >
        {items.map((folder, i) => {
          const ytId = getYouTubeId(
            folder.youtubeUrl ||
              folder.youtubeId ||
              folder.images?.[0]?.youtubeUrl ||
              folder.images?.[0]?.youtubeId,
          );
          const isHovered = i === hoveredIndex;

          return (
            <button
              key={folder.label || i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              className="cursor-target group p-0"
              onClick={() => setOpenFolder(i)}
              aria-label={`Open ${folder.label}`}
              style={{
                flex: "none",
                width: 120,
                height: 340,
                overflow: "hidden",
                cursor: "pointer",
                willChange: "width, height",
                position: "relative",
                background: "#000",
                border: "3px solid var(--ink)",
                boxShadow: "3px 3px 0 var(--ink)",
                transition: "box-shadow 160ms ease",
              }}
            >
              {ytId ? (
                <YouTubeThumb
                  youtubeId={ytId}
                  alt={folder.label}
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-300 ${
                    isHovered ? "scale-105" : ""
                  }`}
                />
              ) : folder.videoSrc ? (
                <video
                  ref={(el) => {
                    videoRefs.current[i] = el;
                  }}
                  src={`${folder.videoSrc}#t=0.001`}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <img
                  src={folder.cover}
                  alt={folder.label}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div
                className={`pointer-events-none absolute inset-x-2 bottom-3 border border-white/20 bg-black/80 px-2 py-1 text-center font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--y)] transition-opacity duration-200 ${
                  isHovered ? "opacity-100" : "opacity-0"
                }`}
              >
                {folder.label}
              </div>
            </button>
          );
        })}
      </div>

      {openFolder !== null && (
        <MediaLightbox
          items={lightboxItems}
          initialIndex={openFolder}
          aspectRatio="16 / 9"
          onClose={() => setOpenFolder(null)}
        />
      )}
    </>
  );
}
