import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getYouTubeId } from "@/lib/youtube";

export interface LightboxSlide {
  id?: string;
  title: string;
  src?: string;
  videoSrc?: string;
  youtubeId?: string;
  youtubeUrl?: string;
  alt?: string;
}

interface MediaLightboxProps {
  items: LightboxSlide[];
  initialIndex?: number;
  aspectRatio?: "16 / 9" | "9 / 16";
  onClose: () => void;
}

export function MediaLightbox({
  items,
  initialIndex = 0,
  aspectRatio = "16 / 9",
  onClose,
}: MediaLightboxProps) {
  const total = items.length;
  const safeInitial = total > 0 ? Math.max(0, Math.min(initialIndex, total - 1)) : 0;
  const [index, setIndex] = useState(safeInitial);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const clampedIdx = total > 0 ? Math.max(0, Math.min(index, total - 1)) : 0;
  const current = items[clampedIdx];

  const hasMultiple = total > 1;
  const prev = () => {
    if (total > 1) setIndex((i) => (i - 1 + total) % total);
  };
  const next = () => {
    if (total > 1) setIndex((i) => (i + 1) % total);
  };

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (hasMultiple && e.key === "ArrowRight") {
        e.preventDefault();
        setIndex((i) => (i + 1) % total);
        return;
      }
      if (hasMultiple && e.key === "ArrowLeft") {
        e.preventDefault();
        setIndex((i) => (i - 1 + total) % total);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], iframe, [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [onClose, hasMultiple, total]);

  const ytId = current
    ? current.youtubeId || getYouTubeId(current.youtubeUrl || current.videoSrc || current.src)
    : null;
  const videoSrc =
    current?.videoSrc ||
    (current?.src && /\.(mp4|mov|webm|m4v)$/i.test(current.src) ? current.src : undefined);

  useEffect(() => {
    if (!ytId && videoSrc && videoRef.current) {
      const v = videoRef.current;
      v.currentTime = 0;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
    }
  }, [clampedIdx, ytId, videoSrc]);

  if (typeof document === "undefined" || !current) return null;

  const isVertical = aspectRatio === "9 / 16";

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex select-none items-center justify-center p-4 sm:p-6"
      style={{
        background: "rgba(16, 16, 16, 0.92)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
    >
      {hasMultiple && (
        <div
          className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-3 sm:left-6 sm:top-6"
          style={{
            border: "3px solid var(--ink)",
            boxShadow: "4px 4px 0 var(--ink)",
            padding: "6px 12px",
            background: "var(--y)",
          }}
        >
          <span className="mono-label font-bold" style={{ color: "var(--ink)" }}>
            ★ {current.title}
          </span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              background: "var(--ink)",
              color: "var(--orange)",
              padding: "4px 10px",
              fontSize: 14,
              letterSpacing: "0.1em",
            }}
          >
            {String(clampedIdx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </div>
      )}

      {hasMultiple && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            prev();
          }}
          aria-label="Previous item"
          className="cursor-target absolute left-3 top-1/2 z-20 -translate-y-1/2 cursor-pointer sm:left-6"
          style={{
            background: "var(--teal)",
            border: "3px solid var(--ink)",
            boxShadow: "4px 4px 0 var(--ink)",
            color: "var(--ink)",
            fontSize: 22,
            fontWeight: 900,
            padding: "10px 14px",
          }}
        >
          ←
        </button>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          ...(isVertical
            ? { height: "min(88vh, 900px)", maxWidth: "90vw", aspectRatio: "9 / 16" }
            : { width: "min(90vw, 1000px)", maxHeight: "82vh", aspectRatio: "16 / 9" }),
          background: "var(--ink)",
          border: "3px solid var(--y)",
          boxShadow: "8px 8px 0 var(--orange)",
        }}
      >
        {ytId ? (
          <iframe
            key={ytId}
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`}
            title={current.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        ) : videoSrc ? (
          <video
            key={videoSrc}
            ref={videoRef}
            src={videoSrc}
            controls
            autoPlay
            playsInline
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : current.src ? (
          <img
            src={current.src}
            alt={current.alt ?? current.title}
            style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-[var(--canvas)]">
            <div className="display text-7xl text-[var(--y)]">{current.id || "01"}</div>
            <div style={{ fontFamily: "var(--font-serif)", fontStyle: "italic", fontSize: 22 }}>
              {current.title}
            </div>
          </div>
        )}

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="cursor-target"
          aria-label="Close modal"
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
        >
          ×
        </button>
      </div>

      {hasMultiple && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          aria-label="Next item"
          className="cursor-target absolute right-3 top-1/2 z-20 -translate-y-1/2 cursor-pointer sm:right-6"
          style={{
            background: "var(--teal)",
            border: "3px solid var(--ink)",
            boxShadow: "4px 4px 0 var(--ink)",
            color: "var(--ink)",
            fontSize: 22,
            fontWeight: 900,
            padding: "10px 14px",
          }}
        >
          →
        </button>
      )}
    </div>,
    document.body,
  );
}
