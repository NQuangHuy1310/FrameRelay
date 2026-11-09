"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { jobKeys } from "../const/query-keys";
import type { JobDetails } from "../schemas";
import { frameRangeSchema } from "../ranges";

const schema = z
  .object({
    trackKey: z.string().trim().min(1).max(80),
    ...frameRangeSchema.shape,
  })
  .refine((value) => value.start <= value.end, {
    path: ["end"],
    message: "Frame cuối phải lớn hơn hoặc bằng frame đầu.",
  });

export function useCreateTrack(job: JobDetails["job"], onCreated: () => void) {
  const cache = useQueryClient();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      trackKey: job.objectCount ? String(job.objectCount + 1) : "",
      start: job.frameStart,
      end: job.frameEnd,
    },
  });
  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof schema>) =>
      requestJson(`/api/jobs/${job.id}/tracks`, z.object({ id: z.uuid() }), {
        method: "POST",
        body: JSON.stringify({
          trackKey: values.trackKey,
          ranges: [{ start: values.start, end: values.end }],
        }),
      }),
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: jobKeys.detail(job.id) });
      onCreated();
    },
  });
  return {
    form,
    mutation,
    onSubmit: form.handleSubmit((values) => mutation.mutate(values)),
  };
}
