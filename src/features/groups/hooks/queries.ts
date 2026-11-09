"use client";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { groupDetailSchema, groupSummarySchema } from "../schemas";

export const groupKeys = {
  all: ["groups"] as const,
  detail: (id: string) => ["groups", id] as const,
};

export function useGroups() {
  return useQuery({
    queryKey: groupKeys.all,
    queryFn: () => requestJson("/api/groups", z.array(groupSummarySchema)),
  });
}

export function useGroup(id: string) {
  return useQuery({
    queryKey: groupKeys.detail(id),
    queryFn: () => requestJson(`/api/groups/${id}`, groupDetailSchema),
  });
}
