"use client";
import { useQuery } from "@tanstack/react-query";
import { requestJson } from "@/shared/lib/http-client";
import { submissionDetailSchema } from "../schemas";
import { submissionKeys } from "../query-keys";

export function useSubmission(id: string) {
  return useQuery({
    queryKey: submissionKeys.detail(id),
    queryFn: () =>
      requestJson(`/api/submissions/${id}`, submissionDetailSchema),
  });
}
