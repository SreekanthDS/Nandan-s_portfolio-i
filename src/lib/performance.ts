import { useEffect, useRef, useState } from "react";

/**
 * Detects if the current user device is low-end based on CPU cores, RAM, or screen width.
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

  return memory <= 4 || cores <= 4 || (isSmallMobile && cores <= 6);
}

export type DeviceSize = "phone" | "tablet" | "desktop";
export type DeviceTier = "lite" | "standard" | "full";

export interface DeviceInfo {
  size: DeviceSize;
  tier: DeviceTier;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isCompact: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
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
 * Safari can hand back a crippled WebGL context whose `getShaderPrecisionFormat()`
 * returns null, causing ogl to throw during init.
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
      webglSupport = Boolean(vert && frag);
    }
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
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
      { rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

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
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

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

/** iOS + iPadOS (which reports as Mac with touch). */
export function isIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const iPadOS = /Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1;
  return /iPad|iPhone|iPod/.test(ua) || iPadOS;
}
