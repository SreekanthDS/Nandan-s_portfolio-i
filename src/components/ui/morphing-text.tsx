import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const morphTime = 1.2;
const cooldownTime = 0.4;

interface MorphingTextProps {
  texts: string[];
  className?: string;
}

export function MorphingText({ texts, className }: MorphingTextProps) {
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);

  const [textIndex, setTextIndex] = useState(0);

  const morphRef = useRef(0);
  const cooldownRef = useRef(cooldownTime);
  const timeRef = useRef(new Date());

  const setStyles = useCallback((fraction: number) => {
    const text1 = text1Ref.current;
    const text2 = text2Ref.current;
    if (!text1 || !text2) return;

    text2.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
    text2.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;

    const invertedFraction = 1 - fraction;
    text1.style.filter = `blur(${Math.min(8 / invertedFraction - 8, 100)}px)`;
    text1.style.opacity = `${Math.pow(invertedFraction, 0.4) * 100}%`;
  }, []);

  const doMorph = useCallback(() => {
    morphRef.current -= cooldownRef.current;
    cooldownRef.current = 0;

    let fraction = morphRef.current / morphTime;

    if (fraction > 1) {
      cooldownRef.current = cooldownTime;
      fraction = 1;
    }

    setStyles(fraction);
  }, [setStyles]);

  const doCooldown = useCallback(() => {
    morphRef.current = 0;
    const text1 = text1Ref.current;
    const text2 = text2Ref.current;

    if (text1 && text2) {
      text2.style.filter = "";
      text2.style.opacity = "100%";
      text1.style.filter = "";
      text1.style.opacity = "0%";
    }
  }, []);

  useEffect(() => {
    let animationFrameId: number;

    const animate = () => {
      const newTime = new Date();
      const dt = (newTime.getTime() - timeRef.current.getTime()) / 1000;
      timeRef.current = newTime;

      cooldownRef.current -= dt;

      if (cooldownRef.current <= 0) {
        doMorph();
      } else {
        doCooldown();
      }

      if (cooldownRef.current <= 0 && morphRef.current / morphTime >= 1) {
        setTextIndex((prev) => (prev + 1) % texts.length);
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [doCooldown, doMorph, texts.length]);

  return (
    <div className={cn("relative flex items-center justify-center text-center font-bold", className)}>
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="threshold">
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>
      <div
        className="flex items-center justify-center"
        style={{ filter: "url(#threshold) blur(0.6px)" }}
      >
        <span
          ref={text1Ref}
          className="absolute inline-block select-none"
        >
          {texts[textIndex % texts.length]}
        </span>
        <span
          ref={text2Ref}
          className="absolute inline-block select-none"
        >
          {texts[(textIndex + 1) % texts.length]}
        </span>
      </div>
    </div>
  );
}

export default MorphingText;
