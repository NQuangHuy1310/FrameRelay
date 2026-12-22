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
      <FieldLabel htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </FieldLabel>
      <Input
        {...inputProps}
        id={id}
        className="min-h-11"
        aria-invalid={!!error}
        aria-describedby={description}
      />
      {hint ? (
        <FieldDescription id={`${id}-hint`} className="text-xs">
          {hint}
        </FieldDescription>
      ) : null}
      {error ? (
        <FieldError id={`${id}-error`} errors={[{ message: error }]} />
      ) : null}
    </Field>
  );
}
