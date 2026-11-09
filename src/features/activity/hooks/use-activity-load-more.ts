import { useEffect, useRef } from "react";

export function useActivityLoadMore(
  canLoad: boolean,
  load: () => Promise<unknown>,
) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = sentinelRef.current;
    if (!canLoad || !target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void load();
      },
      { root: scrollRef.current, rootMargin: "0px 0px 160px 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [canLoad, load]);
  return { scrollRef, sentinelRef };
}
