"use client";

import { useEffect, useRef } from "react";

export function useNotificationLoadMore(
  enabled: boolean,
  loadMore: () => unknown,
) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!enabled || !sentinel || !scrollRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadMore();
      },
      { root: scrollRef.current, rootMargin: "120px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled, loadMore]);
  return { scrollRef, sentinelRef };
}
