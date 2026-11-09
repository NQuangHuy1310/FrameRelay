"use client";
import { useForm, useWatch } from "react-hook-form";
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

export function useInitialMembers(form: ReturnType<typeof useCreateGroup>["form"]) {
  const [annotators = [], reviewers = []] = useWatch({
    control: form.control,
    name: ["annotatorEmails", "qcEmails"],
  });
  function transfer(name: "annotatorEmails" | "qcEmails", email: string) {
    const current = form.getValues(name) ?? [];
    if (current.length >= 50) return;
    const other = name === "annotatorEmails" ? "qcEmails" : "annotatorEmails";
    const options = { shouldDirty: true, shouldValidate: true };
    form.setValue(other, (form.getValues(other) ?? []).filter((item) => item !== email), options);
    form.setValue(name, [...new Set([...current, email])], options);
  }
  return {
    annotators, reviewers,
    transferToAnnotator: (email: string) => transfer("annotatorEmails", email),
    transferToQc: (email: string) => transfer("qcEmails", email),
  };
}
