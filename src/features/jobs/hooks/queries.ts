"use client";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { errorCatalogSchema, jobDetailsSchema, jobSummarySchema, trackPageSchema } from "../schemas";

export const jobKeys = {
  group: (id: string) => ["jobs", "group", id] as const,
  detail: (id: string) => ["jobs", id] as const,
  tracks: (id: string) => ["jobs", id, "tracks"] as const,
};
export function useJobs(groupId: string) {
  return useQuery({ queryKey: jobKeys.group(groupId), queryFn: () => requestJson(`/api/groups/${groupId}/jobs`, z.array(jobSummarySchema)) });
}
export function useJob(jobId: string) {
  return useQuery({ queryKey: jobKeys.detail(jobId), queryFn: () => requestJson(`/api/jobs/${jobId}`, jobDetailsSchema) });
}
export function useTracks(jobId: string, after?: string) {
  return useQuery({ queryKey: [...jobKeys.tracks(jobId), after ?? ""], queryFn: () => requestJson(`/api/jobs/${jobId}/tracks${after ? `?after=${after}` : ""}`, trackPageSchema) });
}
export function useErrorCatalog(groupId?: string) {
  return useQuery({ queryKey: ["error-catalog", groupId], enabled: !!groupId,
    queryFn: () => requestJson(`/api/groups/${groupId}/error-codes`, errorCatalogSchema) });
}
