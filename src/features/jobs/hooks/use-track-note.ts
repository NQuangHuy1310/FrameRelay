"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import type { TrackNoteInput } from "../note-schemas";
import { jobKeys } from "../const/query-keys";

export function useTrackNote() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({
      jobId,
      trackId,
      ...input
    }: TrackNoteInput & { jobId: string; trackId: string }) =>
      requestJson(
        `/api/jobs/${jobId}/tracks/${trackId}/notes`,
        z.object({ ok: z.boolean(), revision: z.number().int().nonnegative() }),
        { method: "PATCH", body: JSON.stringify(input) },
      ),
    onSettled: async (_data, _error, { jobId }) => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: jobKeys.detail(jobId) }),
        cache.invalidateQueries({ queryKey: ["activity", jobId] }),
      ]);
    },
  });
}
