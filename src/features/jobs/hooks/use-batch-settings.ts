"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { batchSettingsSchema } from "../workflow-schemas";
import { useJobWorkflowMutation } from "./workflow-mutations";

export function useBatchSettings(
  jobId: string,
  qcBatchSize: number,
  revision: number,
  onSaved: () => void,
) {
  const form = useForm({
    resolver: zodResolver(batchSettingsSchema),
    defaultValues: { qcBatchSize, revision },
  });
  const mutation = useJobWorkflowMutation(jobId);
  const onSubmit = form.handleSubmit((values) =>
    mutation.mutate({ type: "configure", ...values }, { onSuccess: onSaved }),
  );
  return { form, mutation, onSubmit };
}
