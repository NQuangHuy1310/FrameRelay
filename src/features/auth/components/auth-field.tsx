import type { ComponentProps } from "react";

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
  const description = [
    hint ? `${id}-hint` : undefined,
    `${id}-error`,
    describedBy,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        aria-invalid={!!error}
        aria-describedby={description}
      />
      {hint ? <small id={`${id}-hint`}>{hint}</small> : null}
      <div className="min-h-5">
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      </div>
    </div>
  );
}
