import type { FormEventHandler, ReactNode } from "react";

type AuthFormLayoutProps = {
  onSubmit: FormEventHandler<HTMLFormElement>;
  pending: boolean;
  children: ReactNode;
  className?: string;
};

export function AuthFormLayout({
  onSubmit,
  pending,
  children,
  className = "stack-form",
}: AuthFormLayoutProps) {
  return (
    <form
      className={className}
      onSubmit={onSubmit}
      noValidate
      aria-busy={pending}
    >
      {children}
    </form>
  );
}

export function AuthFormActions({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-3 border-t pt-5 [&>button]:min-h-11">
      {children}
    </div>
  );
}

export function AuthFeedback({
  error,
  success,
}: {
  error?: string;
  success?: string;
}) {
  if (error)
    return (
      <p role="alert" className="field-error">
        {error}
      </p>
    );
  if (success)
    return (
      <p role="status" className="text-sm text-primary">
        {success}
      </p>
    );
  return null;
}
