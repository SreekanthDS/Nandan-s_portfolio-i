"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface LogoItemObject {
  node?: React.ReactNode;
  src?: string;
  alt?: string;
  title?: string;
  href?: string;
}

export type LogoItem = LogoItemObject | React.ReactNode;

export interface LogoLoopProps {
  logos: LogoItem[];
  speed?: number;
  direction?: "left" | "right" | "up" | "down";
  logoHeight?: number;
  gap?: number;
  hoverSpeed?: number;
  scaleOnHover?: boolean;
  fadeOut?: boolean;
  fadeOutColor?: string;
  ariaLabel?: string;
  useCustomRender?: boolean;
  className?: string;
  pauseOnHover?: boolean;
}

export function LogoLoop({
  logos,
  speed = 40,
  direction = "left",
  logoHeight = 48,
  gap = 48,
  hoverSpeed,
  scaleOnHover = true,
  fadeOut = true,
  fadeOutColor = "var(--ink, #111)",
  ariaLabel = "Partner logos",
  useCustomRender = false,
  className,
  pauseOnHover = true,
}: LogoLoopProps) {
  const animId = React.useId().replace(/:/g, "");
  const isVertical = direction === "up" || direction === "down";
  const kfName = `logoloop-anim-${animId}`;

  // Process item renderer
  const renderItem = (item: LogoItem, idx: number) => {
    if (useCustomRender) {
      if (React.isValidElement(item)) return item;
    }

    if (item && typeof item === "object" && !React.isValidElement(item)) {
      const obj = item as LogoItemObject;
      const content = obj.node ? (
        obj.node
      ) : obj.src ? (
        <img
          src={obj.src}
          alt={obj.alt || obj.title || "Logo"}
          style={{ height: logoHeight, objectFit: "contain" }}
          className="max-w-[160px]"
        />
      ) : (
        <span className="font-bold text-sm tracking-wider uppercase">
          {obj.title}
        </span>
      );

      const element = (
        <div
          style={{ height: logoHeight }}
          className={cn(
            "flex items-center justify-center transition-transform duration-200",
            scaleOnHover && "hover:scale-110 cursor-pointer"
          )}
          title={obj.title || obj.alt}
        >
          {content}
        </div>
      );

      if (obj.href) {
        return (
          <a
            key={idx}
            href={obj.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center no-underline"
          >
            {element}
          </a>
        );
      }

      return <React.Fragment key={idx}>{element}</React.Fragment>;
    }

    // Default string or ReactNode rendering
    return (
      <div
        key={idx}
        style={{ height: logoHeight }}
        className={cn(
          "flex items-center justify-center transition-transform duration-200",
          scaleOnHover && "hover:scale-105 cursor-pointer"
        )}
      >
        {item as React.ReactNode}
      </div>
    );
  };

  const isReverse = direction === "right" || direction === "down";

  return (
    <div
      className={cn(
        "relative overflow-hidden logo-loop-container w-full",
        isVertical ? "h-full flex flex-col justify-center" : "flex items-center",
        className
      )}
      aria-label={ariaLabel}
    >
      <style>{`
        @keyframes ${kfName} {
          from {
            transform: ${isVertical ? "translate3d(0, 0, 0)" : "translate3d(0, 0, 0)"};
          }
          to {
            transform: ${isVertical ? "translate3d(0, -50%, 0)" : "translate3d(-50%, 0, 0)"};
          }
        }
        .track-${animId} {
          animation: ${kfName} ${speed}s linear infinite;
          animation-direction: ${isReverse ? "reverse" : "normal"};
          will-change: transform;
        }
        ${
          pauseOnHover || hoverSpeed === 0
            ? `.logo-loop-container:hover .track-${animId} { animation-play-state: paused; }`
            : ""
        }
      `}</style>

      {/* Fade Out Edge Gradients */}
      {fadeOut && !isVertical && (
        <>
          <div
            className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-20 sm:w-28"
            style={{
              background: `linear-gradient(to right, ${fadeOutColor}, transparent)`,
            }}
          />
          <div
            className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-20 sm:w-28"
            style={{
              background: `linear-gradient(to left, ${fadeOutColor}, transparent)`,
            }}
          />
        </>
      )}

      {fadeOut && isVertical && (
        <>
          <div
            className="pointer-events-none absolute top-0 left-0 right-0 z-10 h-16"
            style={{
              background: `linear-gradient(to bottom, ${fadeOutColor}, transparent)`,
            }}
          />
          <div
            className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-16"
            style={{
              background: `linear-gradient(to top, ${fadeOutColor}, transparent)`,
            }}
          />
        </>
      )}

      {/* Animated Track */}
      <div
        className={cn(
          `flex track-${animId}`,
          isVertical ? "flex-col h-max" : "w-max items-center"
        )}
        style={{ gap: `${gap}px` }}
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            className={cn(
              "flex shrink-0 items-center",
              isVertical ? "flex-col" : "flex-row"
            )}
            style={{ gap: `${gap}px` }}
            aria-hidden={dup === 1}
          >
            {logos.map((logo, i) => renderItem(logo, i))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default LogoLoop;
