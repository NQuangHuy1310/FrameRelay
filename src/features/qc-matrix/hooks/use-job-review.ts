"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { jobKeys } from "@/features/jobs/const/query-keys";
import {
  jobReviewResponseSchema,
  type JobCellMutation,
} from "../job-review-schemas";

export function useJobReview(
  jobId: string,
  start: number,
  end: number,
  afterTrackId?: string | null,
) {
  return useInfiniteQuery({
    queryKey: [
      ...jobKeys.detail(jobId),
      "review",
      start,
      end,
      afterTrackId ?? "",
    ],
    initialPageParam: afterTrackId ?? (undefined as string | undefined),
    queryFn: ({ pageParam, signal }) => {
      const params = new URLSearchParams({
        startFrame: String(start),
        endFrame: String(end),
      });
      if (pageParam) params.set("afterTrackId", pageParam);
      return requestJson(
        `/api/jobs/${jobId}/review?${params}`,
        jobReviewResponseSchema,
        { signal },
      );
    },
    getNextPageParam: (page) => page.next ?? undefined,
    refetchInterval: 60000,
  });
}

export function useUpdateJobCell(jobId: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (values: JobCellMutation) =>
      requestJson(`/api/jobs/${jobId}/review`, z.object({ ok: z.boolean() }), {
        method: "PATCH",
        body: JSON.stringify(values),
      }),
    onSettled: async () => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: jobKeys.detail(jobId) }),
        cache.invalidateQueries({ queryKey: ["activity", jobId] }),
        cache.invalidateQueries({ queryKey: ["work-queue"] }),
      ]);
    },
  });
}
