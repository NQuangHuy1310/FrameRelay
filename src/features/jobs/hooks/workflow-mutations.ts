"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import type { FrameRange } from "../ranges";
import { jobKeys } from "../const/query-keys";

export type JobWorkflowAction =
  | {
      type: "complete";
      trackId: string;
      revision: number;
      ranges?: FrameRange[];
      state?: "done" | "draft";
    }
  | { type: "send"; idempotencyKey: string }
  | { type: "configure"; qcBatchSize: number; revision: number };

export function useJobWorkflowMutation(jobId: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (action: JobWorkflowAction) => {
      const path =
        action.type === "complete"
          ? `tracks/${action.trackId}/complete`
          : action.type === "send"
            ? "send-completed"
            : "batch-settings";
      const body =
        action.type === "complete"
          ? {
              revision: action.revision,
              ranges: action.ranges,
              state: action.state,
            }
          : action.type === "send"
            ? { idempotencyKey: action.idempotencyKey }
            : { qcBatchSize: action.qcBatchSize, revision: action.revision };
      return requestJson(
        `/api/jobs/${jobId}/${path}`,
        z.object({ ok: z.boolean() }),
        {
          method: action.type === "configure" ? "PATCH" : "POST",
          body: JSON.stringify(body),
        },
      );
    },
    onSettled: async () => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: jobKeys.detail(jobId) }),
        cache.invalidateQueries({ queryKey: ["activity", jobId] }),
        cache.invalidateQueries({ queryKey: ["submissions"] }),
        cache.invalidateQueries({ queryKey: ["work-queue"] }),
        cache.invalidateQueries({ queryKey: ["notifications"] }),
      ]);
    },
  });
}
