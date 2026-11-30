import { Suspense, type ReactNode } from "react";
import { useInViewOnce } from "@/lib/performance";

/** Mounts children only once the placeholder scrolls near the viewport. */
export function Deferred({
  className,
  minHeight,
  children,
}: {
  className?: string;
  minHeight?: number | string;
  children: ReactNode;
}) {
  const { ref, seen } = useInViewOnce("300px");
  return (
    <div ref={ref} className={className} style={minHeight ? { minHeight } : undefined}>
      {seen ? <Suspense fallback={null}>{children}</Suspense> : null}
    </div>
  );
}
