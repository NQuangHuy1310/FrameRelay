"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/shared/components/ui/field";
import { requestJson } from "@/shared/lib/http-client";
import { createTaskSchema, taskSummarySchema } from "../task-schemas";
import { taskKeys } from "../hooks/use-tasks";

export function CreateTaskForm({
  groupId,
  onCreated,
  onCancel,
}: {
  groupId: string;
  onCreated: (id: string) => void;
  onCancel: () => void;
}) {
  const cache = useQueryClient();
  const form = useForm({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { name: "" },
  });
  const mutation = useMutation({
    mutationFn: (values: { name: string }) =>
      requestJson(`/api/groups/${groupId}/tasks`, taskSummarySchema, {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: async (task) => {
      await cache.invalidateQueries({ queryKey: taskKeys.group(groupId) });
      form.reset();
      onCreated(task.id);
    },
  });
  return (
    <form
      className="space-y-5 pt-2"
      noValidate
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
    >
      <Field data-invalid={!!form.formState.errors.name}>
        <FieldLabel htmlFor="task-name">Tên Task</FieldLabel>
        <Input
          id="task-name"
          className="h-11"
          maxLength={150}
          {...form.register("name")}
          disabled={mutation.isPending}
          aria-invalid={!!form.formState.errors.name}
          aria-describedby="task-name-error"
        />
        <FieldError
          id="task-name-error"
          errors={[form.formState.errors.name]}
        />
      </Field>
      {mutation.error ? (
        <FieldError>{mutation.error.message}</FieldError>
      ) : null}
      <div className="flex justify-end gap-3 border-t pt-4">
        <Button
          className="min-h-11"
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={onCancel}
        >
          Hủy
        </Button>
        <Button
          className="min-h-11"
          type="submit"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Đang tạo…" : "Tạo Task"}
        </Button>
      </div>
    </form>
  );
}
