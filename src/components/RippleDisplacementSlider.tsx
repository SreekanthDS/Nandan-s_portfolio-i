"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface RippleSlide {
  title: string;
  description?: string;
  image: string;
}

export interface RippleDisplacementSliderProps {
  className?: string;
  slides?: RippleSlide[];
  interval?: number;
}

/**
 * Lightweight CSS crossfade photo slider.
 */
function CSSSlider({ slides, interval = 4000, className }: RippleDisplacementSliderProps) {
  const validSlides = useMemo(() => slides?.filter((s) => Boolean(s.image)) ?? [], [slides]);
  const count = validSlides.length;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const prefetchedRef = useRef<Set<string>>(new Set());

  const safeCurrent = count > 0 ? current % count : 0;

  const go = useCallback(
    (dir: number) => {
      setCurrent((i) => (count ? (i + dir + count) % count : 0));
    },
    [count],
  );

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => go(1), interval);
    return () => clearInterval(timer);
  }, [go, interval, count, paused]);

  const WINDOW = 2;
  const visibleIndices = useMemo(() => {
    if (count === 0) return new Set<number>();
    const s = new Set<number>();
    for (let d = -WINDOW; d <= WINDOW; d++) {
      s.add((((safeCurrent + d) % count) + count) % count);
    }
    return s;
  }, [safeCurrent, count]);

  const PREFETCH_AHEAD = 3;
  useEffect(() => {
    if (count === 0) return;
    for (let d = WINDOW + 1; d <= WINDOW + PREFETCH_AHEAD; d++) {
      const idx = (safeCurrent + d) % count;
      const src = validSlides[idx]?.image;
      if (src && !prefetchedRef.current.has(src)) {
        prefetchedRef.current.add(src);
        const img = new Image();
        img.src = src;
      }
    }
  }, [safeCurrent, count, validSlides]);

  if (count === 0) {
    return (
      <div
        className={cn("relative h-full min-h-[320px] w-full overflow-hidden bg-black", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "relative h-full min-h-[320px] w-full select-none overflow-hidden bg-black",
        className,
      )}
      style={{ touchAction: "pan-y" }}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dragStart.current = { x: e.clientX, y: e.clientY };
        setPaused(true);
      }}
      onPointerUp={(e) => {
        const start = dragStart.current;
        dragStart.current = null;
        setPaused(false);
        if (!start) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        // Advance on intentional horizontal swipe, or stationary desktop click
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          go(dx < 0 ? 1 : -1);
        } else if (e.pointerType === "mouse" && Math.abs(dx) < 8 && Math.abs(dy) < 8) {
          go(1);
        }
      }}
      onPointerCancel={() => {
        dragStart.current = null;
        setPaused(false);
      }}
      aria-label="Photo gallery — swipe to browse"
    >
      {validSlides.map((slide, i) => {
        if (!visibleIndices.has(i)) return null;
        return (
          <div
            key={slide.image || i}
            className="absolute inset-0"
            style={{
              opacity: i === safeCurrent ? 1 : 0,
              transition: "opacity 0.6s ease-in-out",
              zIndex: i === safeCurrent ? 1 : 0,
            }}
          >
            <img
              src={slide.image}
              alt={slide.title || `Photo ${i + 1}`}
              className="pointer-events-none h-full w-full object-cover"
              loading={i === safeCurrent ? "eager" : "lazy"}
              draggable={false}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.6) 100%)",
              }}
            />
            {slide.title && (
              <div className="absolute bottom-5 left-5 z-10">
                <h2
                  className="font-bold text-white"
                  style={{
                    fontSize: "clamp(1.2rem, 3vw, 2.5rem)",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.1,
                    textShadow: "0 2px 12px rgba(0,0,0,0.7)",
                  }}
                >
                  {slide.title}
                </h2>
                {slide.description && (
                  <p
                    className="mt-1 max-w-xs text-xs text-white/75"
                    style={{ textShadow: "0 1px 6px rgba(0,0,0,0.8)" }}
                  >
                    {slide.description}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}

      {count > 1 && (
        <div className="pointer-events-none absolute bottom-3 right-4 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold tracking-widest text-white/85">
          {String(safeCurrent + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </div>
      )}
    </div>
  );
}

export function RippleDisplacementSlider(props: RippleDisplacementSliderProps) {
  return <CSSSlider {...props} />;
}

export default RippleDisplacementSlider;
