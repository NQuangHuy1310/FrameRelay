"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { jobKeys, taskKeys } from "../const/query-keys";
import type { createJobFormSchema } from "../schemas";
import { taskSummarySchema, type createTaskSchema } from "../task-schemas";

export function useCreateJobMutation(
  groupId: string,
  onCreated: (id: string) => void,
) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (values: z.output<typeof createJobFormSchema>) =>
      requestJson(`/api/groups/${groupId}/jobs`, z.object({ id: z.uuid() }), {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: async ({ id }) => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: jobKeys.group(groupId) }),
        cache.invalidateQueries({ queryKey: ["groups", groupId] }),
        cache.invalidateQueries({ queryKey: taskKeys.group(groupId) }),
      ]);
      onCreated(id);
    },
  });
}

export function useCreateTaskMutation(
  groupId: string,
  onCreated: (id: string) => void,
) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (values: z.output<typeof createTaskSchema>) =>
      requestJson(`/api/groups/${groupId}/tasks`, taskSummarySchema, {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: async ({ id }) => {
      await cache.invalidateQueries({ queryKey: taskKeys.group(groupId) });
      onCreated(id);
    },
  });
}
