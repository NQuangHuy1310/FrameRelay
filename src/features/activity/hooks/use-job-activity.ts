"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { requestJson } from "@/shared/lib/http-client";
import { activityPageSchema, type ActivityAction } from "../schemas";

export function useJobActivity(
  jobId: string,
  enabled: boolean,
  action: ActivityAction | "all",
  actorId: string,
) {
  return useInfiniteQuery({
    queryKey: ["activity", jobId, "feed", action, actorId],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set("after", pageParam);
      if (actorId) params.set("actorId", actorId);
      if (action !== "all") params.set("action", action);
      return requestJson(
        `/api/jobs/${jobId}/activity?${params}`,
        activityPageSchema,
        { signal },
      );
    },
    getNextPageParam: (page) => page.next ?? undefined,
    enabled,
  });
}
