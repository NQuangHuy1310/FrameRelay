"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { requestJson } from "@/shared/lib/http-client";
import { activityPageSchema } from "../schemas";

export function useJobActivity(jobId: string, enabled: boolean) {
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);
  const after = cursors.at(-1);
  const query = useQuery({
    queryKey: ["activity", jobId, after ?? ""],
    queryFn: () =>
      requestJson(
        `/api/jobs/${jobId}/activity${after ? `?after=${after}` : ""}`,
        activityPageSchema,
      ),
    enabled,
  });
  return {
    query,
    page: cursors.length,
    previous: () =>
      setCursors((values) =>
        values.length > 1 ? values.slice(0, -1) : values,
      ),
    next: () => {
      if (query.data?.next)
        setCursors((values) => [...values, query.data!.next!]);
    },
  };
}
