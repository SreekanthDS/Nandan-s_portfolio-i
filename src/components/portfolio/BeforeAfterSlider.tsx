import { useRef, useState } from "react";

export function BeforeAfterSlider({
  before,
  after,
  label,
}: {
  before: string;
  after: string;
  n: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);

  const setFromClientX = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  };

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={`${label} before and after comparison`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      className="cursor-target relative select-none overflow-hidden focus-visible:outline-2 focus-visible:outline-[var(--y)]"
      style={{
        aspectRatio: "16 / 9",
        border: "3px solid var(--ink)",
        boxShadow: "6px 6px 0 var(--ink)",
        background: "var(--ink)",
        touchAction: "none",
        cursor: "ew-resize",
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setPos((p) => Math.max(0, p - 5));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setPos((p) => Math.min(100, p + 5));
        }
      }}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dragging.current = true;
        (e.target as Element).setPointerCapture?.(e.pointerId);
        setFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging.current) setFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <img
        src={after}
        alt={`${label} after grade`}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        loading="lazy"
      />
      <img
        src={before}
        alt={`${label} before grade`}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        loading="lazy"
      />

      <div
        className="pointer-events-none absolute inset-y-0"
        style={{
          left: `${pos}%`,
          width: 3,
          background: "var(--y)",
          transform: "translateX(-50%)",
        }}
      />
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{
          left: `${pos}%`,
          top: "50%",
          width: 34,
          height: 34,
          transform: "translate(-50%, -50%)",
          background: "var(--y)",
          border: "3px solid var(--ink)",
          boxShadow: "3px 3px 0 var(--ink)",
          fontFamily: "var(--font-mono)",
          fontWeight: 700,
          fontSize: 14,
          color: "var(--ink)",
        }}
      >
        ‹›
      </div>

      <span
        className="mono-label absolute left-2 top-2"
        style={{
          background: "var(--teal)",
          border: "2px solid var(--ink)",
          padding: "2px 6px",
          fontSize: 10,
        }}
      >
        BEFORE
      </span>
      <span
        className="mono-label absolute right-2 top-2"
        style={{
          background: "var(--y)",
          border: "2px solid var(--ink)",
          padding: "2px 6px",
          fontSize: 10,
        }}
      >
        AFTER
      </span>
    </div>
  );
}
