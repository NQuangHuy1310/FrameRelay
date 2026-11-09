"use client";

import { useQuery } from "@tanstack/react-query";
import { HttpError, requestJson } from "@/shared/lib/http-client";
import { overviewSchema } from "../schemas";

export function useOverview(userId: string) {
  return useQuery({
    queryKey: ["overview", userId],
    queryFn: ({ signal }) =>
      requestJson("/api/overview", overviewSchema, {
        signal,
        cache: "no-store",
      }),
    retry: (failures, error) =>
      !(error instanceof HttpError && error.status === 401) && failures < 1,
    refetchOnMount: "always",
  });
}
