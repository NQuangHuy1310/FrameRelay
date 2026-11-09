import { Skeleton } from "@/shared/components/ui/skeleton";
import { Spinner } from "@/shared/components/ui/spinner";

type LoadingVariant = "list" | "form";

export function LoadingPlaceholder({
  variant = "list",
}: {
  variant?: LoadingVariant;
}) {
  return (
    <div aria-hidden="true" className="space-y-5">
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className={
            variant === "list"
              ? "flex items-center gap-4 border-b border-border/60 pb-5 last:border-0 last:pb-0"
              : "space-y-2.5"
          }
        >
          {variant === "list" ? (
            <Skeleton className="size-10 shrink-0 rounded-lg bg-primary/[0.06]" />
          ) : null}
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton
              className={
                row === 1
                  ? "h-3 w-2/5 bg-primary/[0.08]"
                  : "h-3 w-3/5 bg-primary/[0.08]"
              }
            />
            <Skeleton
              className={
                variant === "form"
                  ? "h-11 w-full border border-border/60 bg-muted/60"
                  : "h-2.5 w-4/5"
              }
            />
          </div>
        </div>
      ))}
      {variant === "form" ? (
        <Skeleton className="h-11 w-full bg-primary/[0.08]" />
      ) : null}
    </div>
  );
}

export function ContentLoading({
  label,
  variant = "list",
  hideLabel = false,
}: {
  label: string;
  variant?: LoadingVariant;
  hideLabel?: boolean;
}) {
  return (
    <div className={hideLabel ? "py-4" : "space-y-5 py-4"}>
      <div
        role="status"
        className={
          hideLabel
            ? "sr-only"
            : "flex items-center gap-2.5 text-xs text-muted-foreground"
        }
      >
        <Spinner
          aria-hidden="true"
          role="presentation"
          aria-label={undefined}
          className="shrink-0 text-primary motion-reduce:animate-none"
        />
        <span>{label}</span>
      </div>
      <div aria-busy="true" aria-label={label}>
        <LoadingPlaceholder variant={variant} />
      </div>
    </div>
  );
}
