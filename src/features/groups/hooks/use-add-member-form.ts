"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addMemberSchema } from "../schemas";
import { useAddMemberMutation } from "./use-group-mutations";

export function useAddMemberForm(groupId: string) {
  const form = useForm({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { email: "", annotator: true, qc: false },
  });
  const [annotator, qc] = useWatch({
    control: form.control,
    name: ["annotator", "qc"],
  });
  const mutation = useAddMemberMutation(groupId);
  function registerRole(role: "annotator" | "qc") {
    return form.register(role, {
      onChange: (event) => {
        if (event.target.checked)
          form.setValue(role === "annotator" ? "qc" : "annotator", false);
      },
    });
  }
  const onSubmit = form.handleSubmit((values) => {
    mutation.mutate(values, { onSuccess: () => form.reset() });
  });
  return {
    form,
    mutation,
    onSubmit,
    annotatorField: registerRole("annotator"),
    qcField: registerRole("qc"),
    missingRole: !annotator && !qc,
  };
}
