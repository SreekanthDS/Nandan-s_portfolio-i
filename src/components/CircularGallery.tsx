import * as React from "react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { useDevice } from "@/lib/performance";

export interface CircularGalleryProps {
  images?: string[];
  count?: number;
  tilt?: number;
  radius?: number;
  itemWidth?: number;
  itemHeight?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  showPreview?: boolean;
  parallax?: boolean;
  frontCycle?: boolean;
  className?: string;
}

export function CircularGallery({
  images,
  count: countProp = 150,
  tilt = 55,
  radius: radiusProp = 400,
  itemWidth = 45,
  itemHeight = 60,
  autoRotate = true,
  autoRotateSpeed: speedProp = 3,
  showPreview = true,
  parallax: parallaxProp = true,
  frontCycle = true,
  className,
}: CircularGalleryProps) {
  // Tier-aware tuning. `useDevice()` returns the SSR defaults on the first
  // client render, so this never causes a hydration mismatch — capable phones
  // keep a rich ring, only `lite` devices get the cut-down version.
  const device = useDevice();
  const lite = device.tier === "lite" || device.reducedMotion;
  const compact = device.isCompact;
  const count = lite ? Math.min(countProp, 40) : compact ? Math.min(countProp, 90) : countProp;
  const radius = compact ? Math.min(radiusProp, lite ? 220 : 280) : radiusProp;
  const parallax = compact ? false : parallaxProp;
  const autoRotateSpeed = lite ? Math.min(speedProp, 1.5) : compact ? Math.min(speedProp, 2.2) : speedProp;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLImageElement | null>(null);
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const frontIndexRef = useRef<number>(-1);
  const hoveringRef = useRef<boolean>(false);

  const srcOf = (i: number) =>
    images && images.length > 0 ? images[i % images.length] : undefined;
  const defaultPreview = srcOf(0);

  const optsRef = useRef({ autoRotate, autoRotateSpeed, parallax, tilt });
  useEffect(() => {
    optsRef.current = { autoRotate, autoRotateSpeed, parallax, tilt };
  }, [autoRotate, autoRotateSpeed, parallax, tilt]);

  useEffect(() => {
    const root = rootRef.current;
    const gallery = galleryRef.current;
    if (!root || !gallery) return;

    const items = gsap.utils.toArray<HTMLElement>(
      gallery.querySelectorAll("[data-ring-item]"),
    );
    if (items.length === 0) return;

    const angleIncrement = 360 / items.length;
    const baseAngles = items.map((_, i) => i * angleIncrement - 90);

    items.forEach((item, i) => {
      gsap.set(item, {
        rotationY: 90,
        rotationZ: baseAngles[i],
        transformOrigin: `50% ${radius}px`,
      });
    });
    gsap.set(gallery, { rotationY: 0 });
    if (previewWrapRef.current) gsap.set(previewWrapRef.current, { opacity: 0 });

    const setZ = items.map((item) => gsap.quickSetter(item, "rotationZ", "deg"));

    gsap.fromTo(
      gallery,
      { rotationX: optsRef.current.tilt + 16, opacity: 0 },
      {
        rotationX: optsRef.current.tilt,
        opacity: 1,
        duration: 1.4,
        ease: "power3.out",
      },
    );
    gsap.from(items, {
      opacity: 0,
      duration: 0.7,
      ease: "power1.out",
      stagger: { amount: 1, from: "random" },
    });

    let current = 0;
    let target = 0;
    let dragging = false;
    let lastX = 0;
    let frontIndex = -1;

    const wrap360 = (a: number) => {
      let x = a % 360;
      if (x > 180) x -= 360;
      if (x < -180) x += 360;
      return x;
    };

    const applyFront = (nextIndex: number) => {
      if (nextIndex === frontIndex) return;
      const prev = frontIndex;
      frontIndex = nextIndex;
      frontIndexRef.current = nextIndex;
      if (prev >= 0 && items[prev]) {
        gsap.to(items[prev], { scale: 1, duration: 0.4, ease: "power2.out", overwrite: "auto" });
      }
      if (items[nextIndex]) {
        gsap.to(items[nextIndex], { scale: 1.15, duration: 0.4, ease: "power2.out", overwrite: "auto" });
      }
      if (!hoveringRef.current) {
        const src = srcOf(nextIndex);
        const img = previewRef.current;
        const wrap = previewWrapRef.current;
        if (img && wrap && src) {
          if (!img.src.endsWith(src)) img.src = src;
          gsap.to(wrap, { opacity: 1, duration: 0.35, ease: "power2.out", overwrite: "auto" });
        }
      }
    };

    const tick = () => {
      const { autoRotate: auto, autoRotateSpeed: speed } = optsRef.current;
      if (auto && !dragging) target += (speed / 60) * gsap.ticker.deltaRatio();
      current += (target - current) * 0.05;
      for (let i = 0; i < setZ.length; i++)
        (setZ[i] as (v: number) => void)(baseAngles[i] + current);

      if (frontCycle) {
        // Find item whose angle is closest to 90deg (bottom-front of tilted ring)
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < baseAngles.length; i++) {
          const d = Math.abs(wrap360(baseAngles[i] + current - 90));
          if (d < bestDist) { bestDist = d; best = i; }
        }
        applyFront(best);
      }
    };
    gsap.ticker.add(tick);

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      root.setPointerCapture?.(e.pointerId);
      root.style.cursor = "grabbing";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (optsRef.current.parallax) {
        const rect = root.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(gallery, {
          rotationX: optsRef.current.tilt + py * 3,
          rotationY: px * 3,
          duration: 1.4,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (dragging) {
        target += (e.clientX - lastX) * 0.3;
        lastX = e.clientX;
      }
    };
    const endDrag = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      root.releasePointerCapture?.(e.pointerId);
      root.style.cursor = "grab";
    };

    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointerleave", endDrag);

    return () => {
      gsap.ticker.remove(tick);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", endDrag);
      root.removeEventListener("pointerleave", endDrag);
      gsap.killTweensOf(gallery);
    };
  }, [count, radius, images]);

  const showPreviewImage = (src?: string) => {
    const img = previewRef.current;
    const wrap = previewWrapRef.current;
    if (!img || !wrap || !src) return;
    hoveringRef.current = true;
    if (!img.src.endsWith(src)) img.src = src;
    gsap.to(wrap, { opacity: 1, duration: 0.15, ease: "power2.out", overwrite: true });
  };

  const hidePreviewImage = () => {
    const img = previewRef.current;
    const wrap = previewWrapRef.current;
    if (!wrap) return;
    hoveringRef.current = false;
    if (frontCycle && img) {
      const src = srcOf(Math.max(0, frontIndexRef.current));
      if (src && !img.src.endsWith(src)) img.src = src;
      gsap.to(wrap, { opacity: 1, duration: 0.25, ease: "power1.out", overwrite: true });
    } else {
      gsap.to(wrap, { opacity: 0, duration: 0.25, ease: "power1.out", overwrite: true });
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative h-full w-full overflow-hidden select-none",
        className,
      )}
      style={{ cursor: "grab", perspective: 1600 }}
    >
      {showPreview && defaultPreview ? (
        <div
          ref={previewWrapRef}
          className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
          style={{ width: "min(46%, 380px)", aspectRatio: "3 / 4", opacity: 0 }}
        >
          <img
            ref={previewRef}
            src={defaultPreview}
            alt=""
            className="h-full w-full object-cover"
            style={{
              border: "3px solid var(--ink, #111)",
              boxShadow: "10px 10px 0 var(--ink, #111)",
              background: "var(--ink, #111)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.35) 100%)",
            }}
          />
        </div>
      ) : null}

      <div
        ref={galleryRef}
        className="absolute left-1/2 top-1/2"
        style={{ width: 0, height: 0, transformStyle: "preserve-3d" }}
      >
        {Array.from({ length: count }).map((_, i) => {
          const src = srcOf(i);
          return (
            <div
              key={i}
              data-ring-item
              className="absolute overflow-hidden"
              style={{
                width: itemWidth,
                height: itemHeight,
                marginLeft: -itemWidth / 2,
                marginTop: -itemHeight / 2,
                background: "var(--ink, #111)",
                border: "1px solid rgba(0,0,0,0.6)",
                boxShadow: "0 2px 6px rgba(0,0,0,0.35)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              {src ? (
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onMouseEnter={() => showPreviewImage(src)}
                  onMouseLeave={hidePreviewImage}
                  className="h-full w-full object-cover transition-[transform,filter] duration-300 hover:scale-110 hover:brightness-110"
                />
              ) : null}
            </div>
          );
        })}
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.35) 100%)",
        }}
      />
    </div>
  );
}

export default CircularGallery;
