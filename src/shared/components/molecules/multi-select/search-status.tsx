import { Button } from "@/shared/components/ui/button";

export function SearchStatus({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  if (!message) return null;
  return (
    <div className="space-y-2 p-3 text-sm text-muted-foreground" role="status">
      <p>{message}</p>
      {onRetry ? (
        <Button type="button" variant="outline" onClick={onRetry}>
          Thử lại
        </Button>
      ) : null}
    </div>
  );
}
