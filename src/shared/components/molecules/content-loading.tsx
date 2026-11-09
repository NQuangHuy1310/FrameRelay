import { LoadingMark } from "@/shared/components/atoms/loading-mark";
import { cn } from "@/shared/lib/utils";

export function ContentLoading({
  label,
  hideLabel = false,
  compact = false,
  className,
}: {
  label: string;
  hideLabel?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-atomic="true"
      className={cn(
        "flex min-w-0 flex-col items-center justify-center gap-5 px-4 py-8 text-center",
        compact ? "min-h-28" : "min-h-52",
        className,
      )}
    >
      <LoadingMark compact={compact} />
      <span
        className={
          hideLabel
            ? "sr-only"
            : "text-sm wrap-break-word text-muted-foreground"
        }
      >
        {label}
      </span>
    </div>
  );
}
