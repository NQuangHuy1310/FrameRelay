import type { ReactNode } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";

type AccountSectionProps = {
  id?: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  open?: boolean;
  children: ReactNode;
};

export function AccountSection({
  id,
  title,
  description,
  icon: Icon,
  open,
  children,
}: AccountSectionProps) {
  return (
    <details
      id={id}
      className="group min-w-0 overflow-hidden rounded-xl border border-border bg-card"
      open={open}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3.5 px-5 py-4 transition-colors hover:bg-muted/35 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring group-open:border-b group-open:border-border/70 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-base leading-snug font-semibold text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        <ChevronDown
          className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="p-5 sm:p-6">{children}</div>
    </details>
  );
}
