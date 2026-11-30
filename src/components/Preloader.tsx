import { useEffect, useRef, useState } from "react";
import { MorphingText } from "@/components/ui/morphing-text";

const LOADING_TEXTS = [
  "Page Loading",
  "Nandan Biswal",
  "Visual Artist",
  "Curating Media",
  "Preparing Works",
  "Welcome",
];

interface PreloaderProps {
  isLoading: boolean;
}

const MAX_TOTAL_MS = 2000;
const MIN_ON_SCREEN_MS = 700;
const SESSION_KEY = "nb:preloader-shown";

export function Preloader({ isLoading }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isLoading) return;

    const dismiss = () => {
      setFadeOut(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      hideTimerRef.current = setTimeout(() => setVisible(false), 600);
    };

    let seenThisSession = false;
    let reduced = false;
    try {
      seenThisSession = sessionStorage.getItem(SESSION_KEY) === "1";
      sessionStorage.setItem(SESSION_KEY, "1");
      reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    } catch {
      /* private mode — fall through to timed path */
    }

    if (seenThisSession || reduced) {
      dismiss();
      return () => {
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      };
    }

    const elapsed = typeof performance !== "undefined" ? performance.now() : MAX_TOTAL_MS;
    const wait = Math.max(MIN_ON_SCREEN_MS, Math.min(MAX_TOTAL_MS - elapsed, MAX_TOTAL_MS));

    const minTimer = setTimeout(dismiss, wait);
    return () => {
      clearTimeout(minTimer);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [isLoading]);

  if (!visible) return null;

  return (
    <div
      aria-hidden={fadeOut}
      className={`preloader-auto-hide fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#09090b] text-white transition-opacity duration-600 ease-in-out ${
        fadeOut ? "pointer-events-none opacity-0" : ""
      }`}
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <div className="flex flex-col items-center justify-center gap-6">
        <MorphingText
          texts={LOADING_TEXTS}
          className="h-20 text-3xl font-black tracking-tight text-white sm:text-5xl"
        />

        <div className="mt-4 flex items-center gap-2">
          <span className="h-2 w-2 animate-ping rounded-full bg-[var(--orange)]" />
          <span className="mono-label text-xs uppercase tracking-widest text-zinc-400">
            Page Loading
          </span>
        </div>
      </div>
    </div>
  );
}

export default Preloader;
