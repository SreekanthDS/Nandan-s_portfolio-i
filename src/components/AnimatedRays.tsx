import * as React from "react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface AnimatedRaysProps {
  className?: string;
  children?: React.ReactNode;
}

export function AnimatedRays({ className = "", children }: AnimatedRaysProps) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkDark = () => document.documentElement.classList.contains("dark");
    setIsDark(checkDark());
    const observer = new MutationObserver(() => setIsDark(checkDark()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const stripeColor = isDark ? "rgba(255,255,255,0.10)" : "rgba(17,17,17,0.10)";
  const baseBg = isDark ? "#0b0b0b" : "#faf7f0";

  const stripes = `repeating-linear-gradient(
    100deg,
    ${stripeColor} 0%,
    ${stripeColor} 7%,
    transparent 10%,
    transparent 12%,
    ${stripeColor} 16%
  )`;
  const rainbow = `repeating-linear-gradient(
    100deg,
    #60a5fa 10%,
    #e879f9 15%,
    #60a5fa 20%,
    #5eead4 25%,
    #60a5fa 30%
  )`;

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      {mounted && (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: baseBg }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-[10%] opacity-70 animate-aurora-shift"
            style={{
              backgroundImage: `${rainbow}, ${stripes}`,
              backgroundSize: "200% 200%, 200% 200%",
              filter: "blur(24px)",
              mixBlendMode: isDark ? "screen" : "multiply",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: isDark
                ? "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)"
                : "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.18) 100%)",
            }}
          />
        </>
      )}
      {children ? <div className="relative z-10 h-full w-full">{children}</div> : null}
    </div>
  );
}

export default AnimatedRays;
