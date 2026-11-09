import type { ComponentProps } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";

type AuthFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function AuthField({
  id,
  label,
  hint,
  error,
  "aria-describedby": describedBy,
  ...inputProps
}: AuthFieldProps) {
  const description =
    [
      hint ? `${id}-hint` : undefined,
      error ? `${id}-error` : undefined,
      describedBy,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        {...inputProps}
        id={id}
        className="min-h-11"
        aria-invalid={!!error}
        aria-describedby={description}
      />
      {hint ? (
        <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>
      ) : null}
      <div className="min-h-5">
        {error ? (
          <FieldError id={`${id}-error`} errors={[{ message: error }]} />
        ) : null}
      </div>
    </Field>
  );
}
