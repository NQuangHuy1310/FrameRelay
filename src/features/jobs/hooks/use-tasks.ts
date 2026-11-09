"use client";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { taskSummarySchema } from "../task-schemas";

export const taskKeys = { group: (id: string) => ["tasks", id] as const };
export function useTasks(groupId: string) {
  return useQuery({
    queryKey: taskKeys.group(groupId),
    queryFn: () =>
      requestJson(`/api/groups/${groupId}/tasks`, z.array(taskSummarySchema)),
  });
}
