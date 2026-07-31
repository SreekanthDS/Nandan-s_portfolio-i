import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface Avatar {
  avatar: string;
  name: string;
  href?: string;
}

export interface MaskedAvatarsProps {
  avatars?: Avatar[];
  size?: number;
  border?: number;
  column?: number;
  movement?: number;
  transition?: number;
  ltr?: boolean;
  ringed?: boolean;
  offset?: number;
  blurOnRest?: boolean;
  className?: string;
  orientation?: "horizontal" | "vertical";
  gap?: number;
}

const defaultAvatars: Avatar[] = [
  { avatar: "https://i.pravatar.cc/150?u=a", name: "Garou" },
  { avatar: "https://i.pravatar.cc/150?u=b", name: "Johan" },
  { avatar: "https://i.pravatar.cc/150?u=c", name: "Light" },
  { avatar: "https://i.pravatar.cc/150?u=d", name: "Vegeta" },
];

export function MaskedAvatars({
  avatars = defaultAvatars,
  size = 70,
  border = 8,
  column = 40,
  movement = 0.72,
  transition = 0.18,
  ltr = false,
  ringed = true,
  offset = -3,
  blurOnRest = true,
  className,
  orientation = "horizontal",
  gap = 16,
}: MaskedAvatarsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const isVertical = orientation === "vertical";

  const { dynamicSize, maskImage, circle } = useMemo(() => {
    const dynamicSize = `clamp(${size - 20}px, ${size}px, ${size + 30}px)`;
    const circle = (border * 2 + size) / 2;
    const radX = circle - column - border;
    const maskImage = `radial-gradient(${circle}px ${circle}px at ${radX}px 50%, transparent ${circle - 0.5}px, white ${circle}px)`;
    return { dynamicSize, maskImage, circle };
  }, [size, border, column]);

  const springConfig = { type: "spring" as const, stiffness: 260, damping: 20 };

  return (
    <div
      className={cn("flex", isVertical ? "flex-col items-center" : "items-center", className)}
      style={
        isVertical
          ? { gap: `${gap}px` }
          : { flexDirection: ltr ? "row-reverse" : "row" }
      }
    >
      {avatars.map((person, index) => {
        const isHovered = hoveredIndex === index;
        const isPrevHovered = hoveredIndex === index - 1;

        const baseOffset = -size * 1.5;
        const moveOffset = size * movement;

        const maskPosition = isPrevHovered
          ? `0 ${baseOffset - moveOffset}px`
          : isHovered
            ? `0 ${baseOffset + moveOffset}px`
            : `0 ${baseOffset}px`;

        const chars = person.name.split("");
        const step = 360 / Math.max(chars.length, 1);

        const Wrapper: any = person.href ? "a" : "div";
        const wrapperProps = person.href
          ? {
              href: person.href,
              target: "_blank",
              rel: "noopener noreferrer",
              referrerPolicy: "no-referrer" as const,
              "aria-label": person.name,
            }
          : {};

        return (
          <motion.div
            key={index}
            className="relative"
            style={{
              width: dynamicSize,
              height: dynamicSize,
              marginLeft: isVertical ? 0 : index === 0 ? 0 : -column,
              zIndex: isHovered ? 30 : 10,
            }}
            animate={isVertical ? { x: isHovered ? -6 : 0 } : { y: isHovered ? -8 : 0 }}
            transition={springConfig}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            onFocus={() => setHoveredIndex(index)}
            onBlur={() => setHoveredIndex(null)}
            onTouchStart={() => setHoveredIndex(index)}
          >
            {ringed && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: isHovered ? 1 : 0,
                  transition: `opacity ${transition * 2}s ease`,
                }}
              >
                <motion.div
                  className="absolute inset-0"
                  animate={{ rotate: isHovered ? 360 : 0 }}
                  transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  {chars.map((char, i) => {
                    const angle = i * step + offset;
                    return (
                      <span
                        key={i}
                        className="absolute left-1/2 top-1/2 select-none font-mono text-[10px] font-bold uppercase"
                        style={{
                          color: "#0b0b0b",
                          transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${circle + 8}px)`,
                        }}
                      >
                        {char}
                      </span>
                    );
                  })}
                </motion.div>
              </div>
            )}

            <Wrapper {...wrapperProps} className="block h-full w-full">
              <div
                className="h-full w-full overflow-hidden rounded-full"
                style={{
                  border: `${border}px solid #0b0b0b`,
                  WebkitMaskImage: isVertical || index === 0 ? undefined : maskImage,
                  maskImage: isVertical || index === 0 ? undefined : maskImage,
                  WebkitMaskSize: "100% 300%",
                  maskSize: "100% 300%",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: maskPosition,
                  maskPosition: maskPosition,
                  filter:
                    blurOnRest && hoveredIndex !== null && !isHovered
                      ? "blur(2px)"
                      : "blur(0px)",
                  transition: `mask-position ${transition * 2}s ease, -webkit-mask-position ${transition * 2}s ease, filter ${transition * 2}s ease`,
                }}
              >
                <img
                  src={person.avatar}
                  alt={person.name}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              </div>
            </Wrapper>
          </motion.div>
        );
      })}
    </div>
  );
}

export default MaskedAvatars;
