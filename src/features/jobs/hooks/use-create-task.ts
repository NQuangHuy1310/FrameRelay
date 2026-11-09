"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTaskSchema } from "../task-schemas";
import { useCreateTaskMutation } from "./mutations";

export function useCreateTask(
  groupId: string,
  onCreated: (id: string) => void,
) {
  const form = useForm({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { name: "" },
  });
  const mutation = useCreateTaskMutation(groupId, (id) => {
    form.reset();
    onCreated(id);
  });
  const onSubmit = form.handleSubmit((values) => mutation.mutate(values));
  return { form, mutation, onSubmit };
}
