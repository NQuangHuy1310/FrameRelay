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
  className = "flex flex-col gap-5",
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
    <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5 [&>button]:min-h-11">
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
      <p
        role="alert"
        className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
      >
        {error}
      </p>
    );
  if (success)
    return (
      <p
        role="status"
        className="rounded-lg border border-primary/25 bg-primary/10 px-3.5 py-2.5 text-sm text-primary"
      >
        {success}
      </p>
    );
  return null;
}
