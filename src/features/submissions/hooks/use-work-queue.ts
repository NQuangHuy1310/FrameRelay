"use client";
import { useInfiniteQuery } from "@tanstack/react-query";
import { requestJson } from "@/shared/lib/http-client";
import { workQueuePageSchema } from "../work-queue-schemas";

export const workQueueKeys = { all: ["work-queue"] as const };
export function useWorkQueue(
  userId: string,
  filters: Record<string, string>,
  poll = true,
) {
  return useInfiniteQuery({
    queryKey: [...workQueueKeys.all, userId, filters],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams(filters);
      if (pageParam) params.set("after", pageParam);
      return requestJson(`/api/work-queue?${params}`, workQueuePageSchema, {
        signal,
      });
    },
    getNextPageParam: (page) => page.next ?? undefined,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchInterval: poll ? 30000 : false,
  });
}
