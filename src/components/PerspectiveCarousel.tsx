import * as React from "react";
import { motion, type Transition } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

import { getYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";

export interface PerspectiveCarouselItem {
  src: string;
  title: string;
  alt?: string;
  videoSrc?: string;
  youtubeId?: string;
  youtubeUrl?: string;
}

export interface PerspectiveCarouselProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: PerspectiveCarouselItem[];
  activeIndex?: number;
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  onItemActivate?: (index: number) => void;
  loop?: boolean;
  slideWidth?: number;
  rotationStep?: number;
  inactiveScale?: number;
  transition?: Transition;
  showControls?: boolean;
  showDots?: boolean;
  viewportClassName?: string;
  slideClassName?: string;
  imageClassName?: string;
  labelClassName?: string;
  controlsClassName?: string;
}

const DEFAULT_TRANSITION: Transition = {
  type: "spring",
  bounce: 0.14,
  duration: 0.9,
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max);

export function PerspectiveCarousel({
  items,
  activeIndex,
  defaultActiveIndex = 0,
  onActiveIndexChange,
  onItemActivate,
  loop = false,
  slideWidth = 200,
  rotationStep = 35,
  inactiveScale = 0.88,
  transition = DEFAULT_TRANSITION,
  showControls = true,
  showDots = true,
  viewportClassName,
  slideClassName,
  imageClassName,
  labelClassName,
  controlsClassName,
  className,
  onKeyDown,
  tabIndex,
  ...props
}: PerspectiveCarouselProps) {
  const maxIndex = Math.max(0, items.length - 1);
  const [uncontrolled, setUncontrolled] = React.useState(() =>
    clamp(defaultActiveIndex, 0, maxIndex),
  );
  const currentIndex = clamp(activeIndex ?? uncontrolled, 0, maxIndex);
  void inactiveScale;

  // Responsive slide width: fill the container.
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const [containerW, setContainerW] = React.useState(0);
  React.useEffect(() => {
    if (!wrapperRef.current) return;
    const el = wrapperRef.current;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setContainerW(w);
    });
    ro.observe(el);
    setContainerW(el.getBoundingClientRect().width);
    return () => ro.disconnect();
  }, []);
  const effectiveWidth = React.useMemo(() => {
    const capped = Math.max(96, slideWidth);
    if (containerW <= 0) return capped;
    const responsive = Math.max(120, containerW / 3.4);
    return Math.min(capped, responsive);
  }, [containerW, slideWidth]);

  const select = React.useCallback(
    (next: number) => {
      if (!items.length) return;
      const resolved = loop
        ? (next + items.length) % items.length
        : clamp(next, 0, maxIndex);
      if (activeIndex === undefined) setUncontrolled(resolved);
      onActiveIndexChange?.(resolved);
    },
    [activeIndex, items.length, loop, maxIndex, onActiveIndexChange],
  );

  // Touch/pointer swipe state — lets phones drag through the carousel.
  const swipe = React.useRef({ x: 0, y: 0, active: false });

  if (!items.length) return null;

  const prevDisabled = !loop && currentIndex === 0;
  const nextDisabled = !loop && currentIndex === maxIndex;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      select(currentIndex - 1);
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      select(currentIndex + 1);
    }
  };

  return (
    <div
      {...props}
      ref={wrapperRef}
      tabIndex={tabIndex ?? 0}
      onKeyDown={handleKeyDown}
      className={cn("relative w-full select-none outline-none", className)}
    >
      <div
        className={cn(
          "relative mx-auto flex items-center justify-center overflow-hidden",
          viewportClassName,
        )}
        style={{
          perspective: 1200,
          height: effectiveWidth * (16 / 9),
          touchAction: "pan-y",
        }}
        onPointerDown={(e) => {
          swipe.current = { x: e.clientX, y: e.clientY, active: true };
        }}
        onPointerMove={(e) => {
          const s = swipe.current;
          if (!s.active) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          // Ignore mostly-vertical gestures so page scrolling still works.
          if (Math.abs(dy) > Math.abs(dx)) return;
          if (Math.abs(dx) > 44) {
            s.active = false;
            select(currentIndex + (dx < 0 ? 1 : -1));
          }
        }}
        onPointerUp={() => {
          swipe.current.active = false;
        }}
        onPointerCancel={() => {
          swipe.current.active = false;
        }}
      >
        <div
          className="relative"
          style={{
            transformStyle: "preserve-3d",
            width: effectiveWidth,
            height: effectiveWidth * (16 / 9),
          }}
        >
          {items.map((item, index) => {
            let offset = index - currentIndex;
            if (loop) {
              const n = items.length;
              if (offset > n / 2) offset -= n;
              if (offset < -n / 2) offset += n;
            }
            const isActive = offset === 0;
            const abs = Math.abs(offset);
            const sign = Math.sign(offset);
            const scale = Math.max(1 - abs * 0.12, 0.6);
            const x = offset * effectiveWidth * 0.55;
            const rotateY = -sign * Math.min(abs * rotationStep, 45);
            const z = -abs * 80;
            const opacity = abs > 3 ? 0 : abs === 3 ? 0.2 : 1;

            return (
              <motion.div
                key={index}
                className="absolute inset-0"
                style={{ transformStyle: "preserve-3d" }}
                animate={{
                  x,
                  scale,
                  rotateY,
                  z,
                  opacity,
                  zIndex: 100 - abs,
                }}
                transition={transition}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isActive) onItemActivate?.(index);
                    else select(index);
                  }}
                  className={cn(
                    "cursor-target block h-full w-full overflow-hidden p-0 relative group",
                    slideClassName,
                  )}
                  style={{
                    background: "var(--ink, #111)",
                    border: "3px solid var(--ink, #111)",
                    boxShadow: "6px 6px 0 var(--ink, #111)",
                    color: "var(--canvas, #fff)",
                  }}
                  aria-label={item.title}
                >
                  {(() => {
                    const ytId = getYouTubeId(item.youtubeUrl || item.youtubeId || item.videoSrc || item.src);
                    const ytThumb = ytId ? getYouTubeThumbnail(ytId) : null;
                    const isVideoFile = Boolean(item.src && /\.(mp4|mov|webm|m4v)$/i.test(item.src));
                    const videoUrl = item.videoSrc || (isVideoFile ? item.src : undefined);
                    const imageUrl = ytThumb || (!isVideoFile ? item.src : undefined);

                    if (imageUrl) {
                      return (
                        <>
                          <img
                            src={imageUrl}
                            alt={item.alt ?? item.title}
                            className={cn("h-full w-full object-cover", imageClassName)}
                            draggable={false}
                          />
                          {ytId && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/40 transition-colors">
                              <div
                                className="flex items-center justify-center transition-transform group-hover:scale-110"
                                style={{
                                  width: 40,
                                  height: 40,
                                  background: "var(--y)",
                                  border: "2px solid var(--ink)",
                                  boxShadow: "3px 3px 0 var(--ink)",
                                  borderRadius: "50%",
                                }}
                              >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--ink)">
                                  <path d="M8 5v14l11-7z" />
                                </svg>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    }
                    if (videoUrl) {
                      return (
                        <video
                          src={`${videoUrl}#t=0.001`}
                          className={cn("h-full w-full object-cover", imageClassName)}
                          muted
                          playsInline
                          preload="metadata"
                        />
                      );
                    }
                    return (
                      <div
                        className="flex h-full w-full items-center justify-center"
                        style={{
                          background:
                            "linear-gradient(160deg,#2d2d2d 0%,#1a1a1a 100%)",
                        }}
                      />
                    );
                  })()}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {showControls && (
        <div
          className={cn(
            /* Touch users swipe the deck directly — arrows/dots are desktop-only. */
            "mt-8 hidden items-center justify-center gap-4 md:flex",
            controlsClassName,
          )}
        >

          <button
            type="button"
            onClick={() => select(currentIndex - 1)}
            disabled={prevDisabled}
            className="cursor-target flex h-10 w-10 items-center justify-center disabled:opacity-40"
            style={{
              background: "var(--y, #f5c518)",
              color: "var(--ink, #111)",
              border: "3px solid var(--ink, #111)",
              boxShadow: "4px 4px 0 var(--ink, #111)",
            }}
            aria-label="Previous"
          >
            <ChevronLeft size={20} />
          </button>

          {showDots && (
            <div className="flex items-center gap-2">
              {items.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => select(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  className="cursor-target"
                  style={{
                    width: index === currentIndex ? 22 : 10,
                    height: 10,
                    background:
                      index === currentIndex ? "var(--ink, #111)" : "transparent",
                    border: "2px solid var(--ink, #111)",
                    transition: "width 0.25s ease",
                  }}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => select(currentIndex + 1)}
            disabled={nextDisabled}
            className="cursor-target flex h-10 w-10 items-center justify-center disabled:opacity-40"
            style={{
              background: "var(--y, #f5c518)",
              color: "var(--ink, #111)",
              border: "3px solid var(--ink, #111)",
              boxShadow: "4px 4px 0 var(--ink, #111)",
            }}
            aria-label="Next"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}

export default PerspectiveCarousel;
