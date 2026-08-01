import { useEffect, useState } from "react";
import { MorphingText } from "@/registry/magicui/morphing-text";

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

/** Total wall-clock budget from navigation start — never hold the page longer. */
const MAX_TOTAL_MS = 2000;
const MIN_ON_SCREEN_MS = 700;
const SESSION_KEY = "nb:preloader-shown";

export function Preloader({ isLoading }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const dismiss = () => {
      setFadeOut(true);
      setTimeout(() => setVisible(false), 600);
    };

    let seenThisSession = false;
    let reduced = false;
    try {
      seenThisSession = sessionStorage.getItem(SESSION_KEY) === "1";
      sessionStorage.setItem(SESSION_KEY, "1");
      reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    } catch {
      /* private mode — just fall through to the timed path */
    }

    if (isLoading) return;

    // Already seen it this session (or the user asked for less motion):
    // don't make them sit through it again.
    if (seenThisSession || reduced) {
      dismiss();
      return;
    }

    // The hydration of this page can land late on slow phones; measuring from
    // navigation start (not from mount) keeps the wait bounded either way.
    const elapsed =
      typeof performance !== "undefined" ? performance.now() : MAX_TOTAL_MS;
    const wait = Math.max(MIN_ON_SCREEN_MS, Math.min(MAX_TOTAL_MS - elapsed, MAX_TOTAL_MS));

    const minTimer = setTimeout(dismiss, wait);
    return () => clearTimeout(minTimer);
  }, [isLoading]);

  if (!visible) return null;


  return (
    <div
      // preloader-auto-hide fades the overlay in pure CSS, so it clears even
      // if React hydration lands seconds later on a slow phone.
      className={`preloader-auto-hide fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#09090b] text-white transition-opacity duration-600 ease-in-out ${
        fadeOut ? "opacity-0 pointer-events-none" : ""
      }`}
      style={{
        fontFamily: "var(--font-sans)",
      }}
    >
      <div className="flex flex-col items-center justify-center gap-6">
        <MorphingText
          texts={LOADING_TEXTS}
          className="text-3xl sm:text-5xl font-black tracking-tight text-white h-20"
        />

        <div className="flex items-center gap-2 mt-4">
          <span className="h-2 w-2 rounded-full bg-[var(--orange)] animate-ping" />
          <span className="mono-label text-xs uppercase tracking-widest text-zinc-400">
            Page Loading
          </span>
        </div>
      </div>
    </div>
  );
}

export default Preloader;
