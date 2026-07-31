import { useEffect, useRef, useState } from "react";

/**
 * Detects if the current user device is low-end based on CPU cores, RAM, or screen width.
 * Realme Narzo 50A (Helio G85): 8 cores but only 4GB RAM → detected via deviceMemory <= 4.
 */
export function isLowEndDevice(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
  };

  const cores = nav.hardwareConcurrency || 8;
  const memory = nav.deviceMemory || 8;
  const isSmallMobile = window.innerWidth < 768;

  // Low end: <=4GB RAM, or <=4 CPU cores, or small mobile with <=6 cores
  return memory <= 4 || cores <= 4 || (isSmallMobile && cores <= 6);
}

/**
 * Hook that returns stable device capability flags.
 * isLowEnd  → reduced GPU/CPU budget (hide WebGL effects, static bg, etc.)
 * isMobile  → screen width < 1024 (tablet + phone)
 * isPhone   → screen width < 768
 * isTouchOnly → no fine-pointer (no hover effects)
 */
export interface DeviceCapability {
  isLowEnd: boolean;
  isMobile: boolean;
  isPhone: boolean;
  isTouchOnly: boolean;
}

export function useDeviceCapability(): DeviceCapability {
  const [cap, setCap] = useState<DeviceCapability>(() => ({
    isLowEnd: false,
    isMobile: false,
    isPhone: false,
    isTouchOnly: false,
  }));

  useEffect(() => {
    const measure = () => {
      const w = window.innerWidth;
      const isMobile = w < 1024;
      const isPhone = w < 768;
      const isTouchOnly =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches;
      const isLowEnd = isLowEndDevice();

      setCap({ isLowEnd, isMobile, isPhone, isTouchOnly });
    };

    measure();

    const mql = typeof window.matchMedia === "function"
      ? window.matchMedia("(pointer: coarse)")
      : null;

    window.addEventListener("resize", measure, { passive: true });
    mql?.addEventListener?.("change", measure);

    return () => {
      window.removeEventListener("resize", measure);
      mql?.removeEventListener?.("change", measure);
    };
  }, []);

  return cap;
}

/**
 * Hook to manage video preloading and play/pause based on viewport intersection.
 * - Proximity (e.g. 300px rootMargin): preloads video metadata so hover/scroll is instant.
 * - Viewport visibility: calls video.play() when visible, video.pause() when off-screen.
 */
export function useViewportVideo(options?: {
  rootMargin?: string;
  threshold?: number;
  autoPlayWhenInView?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);

  const rootMargin = options?.rootMargin ?? "300px";
  const threshold = options?.threshold ?? 0.1;
  const autoPlay = options?.autoPlayWhenInView ?? true;

  // Proximity observer (for preloading metadata before element enters viewport)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  // Viewport visibility observer (for pausing off-screen videos)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  // Handle play/pause on video element when visibility changes
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (isInView) {
      if (autoPlay) {
        v.play().catch(() => {});
      }
    } else {
      v.pause();
    }
  }, [isInView, autoPlay]);

  return {
    containerRef,
    videoRef,
    isInView,
    isNearViewport,
  };
}
