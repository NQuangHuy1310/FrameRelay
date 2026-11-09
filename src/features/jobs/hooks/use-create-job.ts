"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import type { z } from "zod";
import { createJobFormSchema } from "../schemas";
import { useCreateJobMutation } from "./mutations";

export function useCreateJob(groupId: string, taskId: string) {
  const router = useRouter();
  const form = useForm<
    z.input<typeof createJobFormSchema>,
    unknown,
    z.output<typeof createJobFormSchema>
  >({
    resolver: zodResolver(createJobFormSchema),
    defaultValues: { taskId, name: "", annotatorId: "", qcId: "" },
  });
  const mutation = useCreateJobMutation(groupId, (id) =>
    router.push(`/groups/${groupId}/jobs/${id}`),
  );
  const onSubmit = form.handleSubmit((values) => mutation.mutate(values));
  return { form, mutation, onSubmit };
}
