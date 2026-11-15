import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  metadata?: ReactNode;
  actions?: ReactNode;
};

export function PageHeader({
  title,
  description,
  metadata,
  actions,
}: PageHeaderProps) {
  return (
    <header className="page-header min-w-0 shrink-0 space-y-3">
      <div className="flex min-w-0 flex-col items-start gap-4 sm:flex-row sm:justify-between">
        <div className="min-w-0 space-y-2 wrap-anywhere">
          <h1 className="m-0 text-2xl leading-[1.35] font-semibold tracking-[-0.6px]">
            {title}
          </h1>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
          {metadata ? (
            <div className="text-sm text-muted-foreground">{metadata}</div>
          ) : null}
        </div>
        {actions ? (
          <div className="flex max-w-full flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}
