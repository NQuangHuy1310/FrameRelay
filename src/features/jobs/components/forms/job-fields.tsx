import { JobAssignmentFields } from "./job-assignment-fields";
import { Input } from "@/shared/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/shared/components/ui/field";
import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import type { z } from "zod";
import type { GroupDetail } from "@/features/groups/schemas";
import type { createJobFormSchema } from "../../schemas";

type Values = z.input<typeof createJobFormSchema>;
type Props = {
  register: UseFormRegister<Values>;
  control: Control<Values, unknown, z.output<typeof createJobFormSchema>>;
  errors: FieldErrors<Values>;
  group: GroupDetail;
  disabled: boolean;
};

export function JobFields({ register, errors, ...assignment }: Props) {
  return (
    <>
      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="job-name">Tên Job</FieldLabel>
        <Input
          className="h-11"
          id="job-name"
          placeholder="Ví dụ: Job video 01"
          maxLength={150}
          {...register("name")}
          aria-invalid={!!errors.name}
          aria-describedby="job-name-error"
        />
        <FieldError id="job-name-error" errors={[errors.name]} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        {(["objectCount", "frameCount"] as const).map((field, index) => (
          <Field key={field} data-invalid={!!errors[field]}>
            <FieldLabel htmlFor={field}>
              {index === 0 ? "Số lượng object" : "Số lượng frames"}
            </FieldLabel>
            <Input
              className="h-11"
              id={field}
              type="number"
              placeholder={index === 0 ? "Ví dụ: 10" : "Ví dụ: 1000"}
              min={1}
              step={1}
              max={2147483647}
              {...register(field, { valueAsNumber: true })}
              aria-invalid={!!errors[field]}
              aria-describedby={`${field}-error`}
            />
            <FieldError id={`${field}-error`} errors={[errors[field]]} />
          </Field>
        ))}
      </div>
      <JobAssignmentFields {...assignment} />
    </>
  );
}
