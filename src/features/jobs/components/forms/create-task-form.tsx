"use client";
import { Input } from "@/shared/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/shared/components/ui/field";
import { useCreateTask } from "../../hooks/use-create-task";
import { CreateFormFooter } from "./create-form-footer";

export function CreateTaskForm({
  groupId,
  onCreated,
  onCancel,
}: {
  groupId: string;
  onCreated: (id: string) => void;
  onCancel: () => void;
}) {
  const { form, mutation, onSubmit } = useCreateTask(groupId, onCreated);
  return (
    <form className="space-y-5 pt-2" noValidate onSubmit={onSubmit}>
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
      <CreateFormFooter
        pending={mutation.isPending}
        error={mutation.error}
        label="Tạo Task"
        onCancel={onCancel}
      />
    </form>
  );
}
