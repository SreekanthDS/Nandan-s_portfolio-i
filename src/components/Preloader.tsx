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

export function Preloader({ isLoading }: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Keep preloader for at least 1.8s for smooth text morphing experience
    const minTimer = setTimeout(() => {
      if (!isLoading) {
        setFadeOut(true);
        setTimeout(() => setVisible(false), 600); // 600ms fade transition
      }
    }, 1800);

    return () => clearTimeout(minTimer);
  }, [isLoading]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#09090b] text-white transition-opacity duration-600 ease-in-out ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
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
