import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";

export type MagneticImage = {
  src: string;
  alt?: string;
  caption?: string;
  videoSrc?: string;
  youtubeUrl?: string;
  youtubeId?: string;
};

export type MagneticFolder = {
  cover: string;
  label: string;
  images: MagneticImage[];
  videoSrc?: string;
  youtubeUrl?: string;
  youtubeId?: string;
};

type Props = {
  folders: MagneticFolder[];
  collapsedWidth?: number;
  hoverWidth?: number;
  collapsedHeight?: number;
  hoverHeight?: number;
  gap?: number;
  influence?: number;
};

export default function MagneticCarousel({
  folders,
  gap = 14,
  influence = 200,
  aspectRatio = 9 / 26, // width / height — target ~270px tall bars
  hoverScale = 1.5,
}: Props & { aspectRatio?: number; hoverScale?: number }) {
  const items = folders ?? [];
  const count = items.length;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const [factors, setFactors] = useState<number[]>(() => items.map(() => 0));
  const [openFolder, setOpenFolder] = useState<number | null>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const targetRef = useRef<number[]>(items.map(() => 0));
  const curRef = useRef<number[]>(items.map(() => 0));
  const loopRef = useRef<number>(0);

  useEffect(() => {
    targetRef.current = items.map(() => 0);
    curRef.current = items.map(() => 0);
    setFactors(items.map(() => 0));
  }, [count]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Viewport width drives the phone-vs-desktop layout switch.
  const [viewportW, setViewportW] = useState(0);
  useEffect(() => {
    const update = () => setViewportW(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(
    () => () => {
      if (loopRef.current) cancelAnimationFrame(loopRef.current);
    },
    []
  );

  // Determine which bar the cursor is hovering (max factor above threshold).
  let hoveredIndex = -1;
  let maxF = 0.35;
  for (let i = 0; i < factors.length; i++) {
    const f = factors[i] ?? 0;
    if (f > maxF) {
      maxF = f;
      hoveredIndex = i;
    }
  }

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

  // Derive responsive sizes so bars always fit the container.
  const n = Math.max(count, 1);
  const availW = Math.max(0, size.w - gap * (n - 1));
  const collapsedWidth = availW > 0 ? availW / n : 0;
  const bump = collapsedWidth * (hoverScale - 1);
  const minWidth = collapsedWidth * 0.5;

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
      setFactors([...cur]);
      loopRef.current = moving ? requestAnimationFrame(step) : 0;
    };
    loopRef.current = requestAnimationFrame(step);
  };

  const setTargetFromCursor = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = clientX - rect.left;
    const n = items.length;
    const totalBase = n * collapsedWidth + (n - 1) * gap;
    const startX = (rect.width - totalBase) / 2;
    targetRef.current = items.map((_, i) => {
      const center = startX + i * (collapsedWidth + gap) + collapsedWidth / 2;
      const dist = Math.abs(cx - center);
      const f = Math.max(0, 1 - dist / influence);
      return f * f * (3 - 2 * f);
    });
    startLoop();
  };

  const onMove = (e: React.MouseEvent) => setTargetFromCursor(e.clientX);
  const onLeave = () => {
    targetRef.current = items.map(() => 0);
    startLoop();
  };

  // Conservation model: hovered bar grows by `bump * f`, siblings share the shrink.
  const totalExtra = factors.reduce((s, f) => s + (f ?? 0) * bump, 0);
  const sizeFor = (i: number) => {
    const f = factors[i] ?? 0;
    const extra = bump * f;
    const shrink = n > 1 ? (totalExtra - extra) / (n - 1) : 0;
    const width = Math.max(minWidth, collapsedWidth + extra - shrink);
    const rawH = width / aspectRatio;
    // The container is a flex child with no intrinsic height, so `size.h` can
    // read 0 on first measure — falling back to the ratio height keeps the bars
    // full-size instead of collapsing them to slivers.
    const height = size.h > 0 ? Math.max(Math.min(rawH, size.h), size.h * 0.86) : rawH;
    return { width, height };
  };

  // Phone rail is a *viewport* decision, not a container one: the tile is
  // narrower than the screen, so measuring the container turned tablets and
  // small desktop panes into the phone layout.
  const isMobile = viewportW > 0 && viewportW < 768;

  if (isMobile) {
    return (
      <>
        {/* Swipeable scroll-snap rail — native momentum scrolling, no JS per frame. */}
        <div
          ref={containerRef}
          className="hide-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-1 pb-2"
          style={{ width: "100%", scrollBehavior: "smooth", WebkitOverflowScrolling: "touch" }}
        >
          {items.map((folder, i) => {
            const ytId = getYouTubeId(folder.youtubeUrl || folder.youtubeId || folder.images?.[0]?.youtubeUrl || folder.images?.[0]?.youtubeId);
            const ytCover = ytId ? getYouTubeThumbnail(ytId) : null;

            return (
              <div
                key={i}
                className="cursor-target group relative h-[190px] w-[72%] shrink-0 snap-center overflow-hidden border-[3px] border-[var(--ink)] cursor-pointer"
                onClick={() => setOpenFolder(i)}
                style={{
                  boxShadow: "4px 4px 0 var(--ink)",
                  background: "#000",
                  borderRadius: "4px",
                }}
              >
                {ytCover ? (
                  <img
                    src={ytCover}
                    alt={folder.label}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : folder.videoSrc ? (
                  <video
                    src={`${folder.videoSrc}#t=0.001`}
                    muted
                    loop
                    playsInline
                    preload="none"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      pointerEvents: "none",
                    }}
                  />
                ) : (
                  <img
                    src={folder.cover}
                    alt={folder.label}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                )}
                {/* Sticker overlay with title */}
                <div
                  className="absolute left-3 bottom-3 px-3 py-1 bg-black/85 border border-white/20 text-[var(--y)] font-bold text-xs tracking-wider"
                  style={{
                    fontFamily: "var(--font-mono)",
                    textTransform: "uppercase",
                  }}
                >
                  {folder.label}
                </div>
              </div>
            );
          })}
        </div>

        {openFolder !== null && (
          <Lightbox
            folders={items}
            initialIndex={openFolder}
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
        onMouseMove={onMove}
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
          const { width, height } = sizeFor(i);
          const f = factors[i] ?? 0;
          const isHovered = i === hoveredIndex;
          const ytId = getYouTubeId(folder.youtubeUrl || folder.youtubeId || folder.images?.[0]?.youtubeUrl || folder.images?.[0]?.youtubeId);
          const ytCover = ytId ? getYouTubeThumbnail(ytId) : null;

          return (
            <div
              key={i}
              className="cursor-target group"
              onClick={() => setOpenFolder(i)}
              aria-label={`Open ${folder.label}`}
              role="button"
              style={{
                flex: "none",
                width,
                height,
                overflow: "hidden",
                cursor: "pointer",
                willChange: "width, height",
                position: "relative",
                background: "#000",
                border: "3px solid var(--ink)",
                boxShadow: f > 0.05 ? "6px 6px 0 var(--ink)" : "3px 3px 0 var(--ink)",
                transition: "box-shadow 160ms ease",
              }}
            >
              {ytId && isHovered ? (
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&cc_load_policy=0&disablekb=1&playsinline=1`}
                    title={folder.label}
                    allow="autoplay; encrypted-media"
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[160%] h-[160%] min-w-full min-h-full object-cover scale-125 pointer-events-none"
                    style={{ border: "none" }}
                  />
                </div>
              ) : ytCover ? (
                <img
                  src={ytCover}
                  alt={folder.label}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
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
                  preload="auto"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    pointerEvents: "none",
                  }}
                />
              ) : (
                <img
                  src={folder.cover}
                  alt={folder.label}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {openFolder !== null && (
        <Lightbox
          folders={items}
          initialIndex={openFolder}
          onClose={() => setOpenFolder(null)}
        />
      )}
    </>
  );
}

function Lightbox({
  folders,
  initialIndex,
  onClose,
}: {
  folders: MagneticFolder[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [folderIdx, setFolderIdx] = useState(initialIndex);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const total = folders.length;
  const currentFolder = folders[folderIdx] || folders[0]!;
  const currentImage = currentFolder.images?.[0] || {
    src: currentFolder.cover,
    videoSrc: currentFolder.videoSrc,
  };

  const videoSrc = currentFolder.videoSrc || currentImage.videoSrc;
  const youtubeUrl = currentFolder.youtubeUrl || currentFolder.youtubeId || currentImage.youtubeUrl || currentImage.youtubeId;
  const youtubeId = getYouTubeId(youtubeUrl || videoSrc);

  const isVideo = Boolean(youtubeId || videoSrc);

  const next = () => setFolderIdx((i) => (i + 1) % total);
  const prev = () => setFolderIdx((i) => (i - 1 + total) % total);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  // Ensure video auto-plays when modal opens or slide changes
  useEffect(() => {
    if (!youtubeId && isVideo && videoRef.current) {
      const v = videoRef.current;
      v.currentTime = 0;
      const promise = v.play();
      if (promise !== undefined) {
        promise.catch(() => {
          v.muted = true;
          v.play().catch(() => {});
        });
      }
    }
  }, [folderIdx, isVideo, youtubeId]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      onClick={onClose}
      className="cursor-target fixed inset-0 flex items-center justify-center select-none"
      style={{
        zIndex: 9999,
        background: "rgba(0, 0, 0, 0.88)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
    >
      {/* Top info */}
      <div
        className="absolute left-6 top-6 flex items-center gap-3 z-10"
        style={{
          border: "3px solid var(--ink)",
          boxShadow: "4px 4px 0 var(--ink)",
          padding: "6px 12px",
          pointerEvents: "none",
          background: "var(--y)",
        }}
      >
        <div className="mono-label font-bold" style={{ color: "var(--ink)" }}>
          ★ {currentFolder.label}
        </div>
        <div
          style={{
            fontFamily: "var(--font-display)",
            background: "var(--ink)",
            color: "var(--orange)",
            padding: "4px 10px",
            fontSize: 14,
            letterSpacing: "0.1em",
          }}
        >
          {String(folderIdx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </div>
      </div>

      {/* Close button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Close"
        style={{
          position: "absolute",
          top: 24,
          right: 24,
          background: "var(--orange)",
          border: "3px solid var(--ink)",
          boxShadow: "4px 4px 0 var(--ink)",
          color: "var(--ink)",
          fontSize: 18,
          fontWeight: 900,
          cursor: "pointer",
          lineHeight: 1,
          padding: "8px 12px",
          zIndex: 20,
        }}
      >
        ✕
      </button>

      {/* Prev button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
        aria-label="Previous Reel"
        style={{
          position: "absolute",
          left: 24,
          top: "50%",
          transform: "translateY(-50%)",
          background: "var(--teal)",
          border: "3px solid var(--ink)",
          boxShadow: "4px 4px 0 var(--ink)",
          color: "var(--ink)",
          fontSize: 22,
          fontWeight: 900,
          cursor: "pointer",
          padding: "10px 14px",
          zIndex: 20,
        }}
      >
        ←
      </button>

      {/* Media container */}
      <div 
        className="relative flex items-center justify-center p-4 max-w-[90vw] max-h-[80vh] w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {youtubeId ? (
          <div
            className="w-full max-w-[85vw] max-h-[75vh]"
            style={{
              aspectRatio: "16 / 9",
              border: "4px solid var(--ink)",
              boxShadow: "12px 12px 0 var(--orange)",
              background: "#000",
            }}
          >
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
              title={currentFolder.label}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ width: "100%", height: "100%", border: "none" }}
            />
          </div>
        ) : isVideo ? (
          <video
            key={videoSrc}
            ref={videoRef}
            src={videoSrc}
            controls
            autoPlay
            playsInline
            className="max-w-[85vw] max-h-[75vh] object-contain rounded"
            style={{
              border: "4px solid var(--ink)",
              boxShadow: "12px 12px 0 var(--orange)",
              background: "#000",
            }}
          />
        ) : (
          <img
            src={currentImage.src}
            alt={currentImage.alt ?? currentFolder.label}
            className="max-w-[85vw] max-h-[75vh] object-contain"
            style={{
              border: "4px solid var(--ink)",
              boxShadow: "12px 12px 0 var(--orange)",
              background: "var(--canvas)",
            }}
          />
        )}
      </div>

      {/* Next button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
        aria-label="Next Reel"
        style={{
          position: "absolute",
          right: 24,
          top: "50%",
          transform: "translateY(-50%)",
          background: "var(--teal)",
          border: "3px solid var(--ink)",
          boxShadow: "4px 4px 0 var(--ink)",
          color: "var(--ink)",
          fontSize: 22,
          fontWeight: 900,
          cursor: "pointer",
          padding: "10px 14px",
          zIndex: 20,
        }}
      >
        →
      </button>
    </div>,
    document.body
  );
}
