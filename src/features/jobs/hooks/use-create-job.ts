"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { createJobFormSchema } from "../schemas";
import { jobKeys } from "../query-keys";
import { taskKeys } from "./use-tasks";

export function useCreateJob(groupId: string, taskId: string) {
  const cache = useQueryClient();
  const router = useRouter();
  const form = useForm<
    z.input<typeof createJobFormSchema>,
    unknown,
    z.output<typeof createJobFormSchema>
  >({
    resolver: zodResolver(createJobFormSchema),
    defaultValues: { taskId, name: "", annotatorId: "", qcId: "" },
  });
  const mutation = useMutation({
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
      router.push(`/jobs/${id}`);
    },
  });
  return {
    form,
    mutation,
    onSubmit: form.handleSubmit((values) => mutation.mutate(values)),
  };
}
