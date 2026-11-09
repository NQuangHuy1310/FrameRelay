"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createGroupSchema } from "../schemas";
import { useCreateGroupMutation } from "./use-group-mutations";

export function useCreateGroup() {
  const form = useForm<
    z.input<typeof createGroupSchema>,
    unknown,
    z.output<typeof createGroupSchema>
  >({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { name: "", annotatorEmails: [], qcEmails: [] },
  });
  const mutation = useCreateGroupMutation();
  const onSubmit = form.handleSubmit((values) => mutation.mutate(values));
  return { form, mutation, onSubmit };
}
