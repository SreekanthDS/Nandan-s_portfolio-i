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

/* ------------------------------------------------------------------
   Single source of truth for device capability.

   Layout must NEVER depend on this (use CSS breakpoints instead) —
   it drives *behaviour* only: which effect runs, how heavy it is.
   ------------------------------------------------------------------ */

export type DeviceSize = "phone" | "tablet" | "desktop";
export type DeviceTier = "lite" | "standard" | "full";

export interface DeviceInfo {
  size: DeviceSize;
  tier: DeviceTier;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  /** phone or tablet */
  isCompact: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
  /** true until the first client measurement lands (SSR-safe default) */
  hydrating: boolean;
}

const SSR_DEVICE: DeviceInfo = {
  size: "desktop",
  tier: "full",
  isPhone: false,
  isTablet: false,
  isDesktop: true,
  isCompact: false,
  isTouch: false,
  reducedMotion: false,
  hydrating: true,
};

function measureDevice(): DeviceInfo {
  const w = window.innerWidth;
  const size: DeviceSize = w < 768 ? "phone" : w < 1024 ? "tablet" : "desktop";

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
  };
  const cores = nav.hardwareConcurrency || 8;
  const memory = nav.deviceMemory || (size === "desktop" ? 8 : 4);

  const mm = typeof window.matchMedia === "function" ? window.matchMedia.bind(window) : null;
  const isTouch = mm ? mm("(pointer: coarse)").matches : false;
  const reducedMotion = mm ? mm("(prefers-reduced-motion: reduce)").matches : false;

  let tier: DeviceTier;
  if (memory <= 3 || cores <= 3) {
    tier = "lite";
  } else if (size === "desktop" && cores >= 6) {
    tier = "full";
  } else if (memory >= 6 && cores >= 6) {
    // capable modern phone / tablet
    tier = "full";
  } else if (memory >= 4 && cores >= 4) {
    tier = "standard";
  } else {
    tier = "lite";
  }

  if (reducedMotion) tier = "lite";

  return {
    size,
    tier,
    isPhone: size === "phone",
    isTablet: size === "tablet",
    isDesktop: size === "desktop",
    isCompact: size !== "desktop",
    isTouch,
    reducedMotion,
    hydrating: false,
  };
}

export function useDevice(): DeviceInfo {
  const [device, setDevice] = useState<DeviceInfo>(SSR_DEVICE);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setDevice((prev) => {
          const next = measureDevice();
          // avoid re-render churn on every resize pixel
          if (
            prev.size === next.size &&
            prev.tier === next.tier &&
            prev.isTouch === next.isTouch &&
            prev.reducedMotion === next.reducedMotion &&
            !prev.hydrating
          ) {
            return prev;
          }
          return next;
        });
      });
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("orientationchange", update, { passive: true });
    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    motionQuery?.addEventListener?.("change", update);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      motionQuery?.removeEventListener?.("change", update);
    };
  }, []);

  return device;
}

/**
 * Real WebGL capability probe.
 *
 * Safari (especially virtualised / low-power GPU modes) hands back a context
 * whose `getShaderPrecisionFormat()` returns null, which makes three.js and ogl
 * throw during init and takes the whole page down. Probing here lets callers
 * fall back to the CSS version instead of crashing.
 */
let webglSupport: boolean | null = null;
export function hasWebGL(): boolean {
  if (typeof document === "undefined") return false;
  if (webglSupport !== null) return webglSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl || typeof gl.getShaderPrecisionFormat !== "function") {
      webglSupport = false;
    } else {
      const vert = gl.getShaderPrecisionFormat(gl.VERTEX_SHADER, gl.HIGH_FLOAT);
      const frag = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
      webglSupport = !!vert && !!frag;
    }
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

/** True once the component has hydrated on the client. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}


/** True when the element is (near) the viewport — for lazy mounting heavy widgets. */
export function useInViewOnce(rootMargin = "200px") {
  const ref = useRef<HTMLDivElement | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (seen) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, seen]);

  return { ref, seen };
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

/* ---------------- Browser / platform detection (Safari quirks) ---------------- */

/** iOS + iPadOS (which reports as Mac with touch). */
export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const iPadOS = /Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1;
  return /iPad|iPhone|iPod/.test(ua) || iPadOS;
}

/** Any WebKit-based Safari (desktop macOS or iOS) — excludes Chrome/Edge on Mac. */
export function isSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(ua) || isIOS();
}
