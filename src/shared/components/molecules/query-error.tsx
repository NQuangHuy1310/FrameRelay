import { AlertCircle } from "lucide-react";
import {
  Alert,
  AlertTitle,
  AlertDescription,
} from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import { HttpError } from "@/shared/lib/http-client";
import { cn } from "@/shared/lib/utils";

type Props = {
  error?: unknown;
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  retrying?: boolean;
  className?: string;
};

export function QueryError({
  error,
  title = "Không tải được dữ liệu",
  description,
  onRetry,
  retryLabel = "Thử lại",
  retrying = false,
  className,
}: Props) {
  const message =
    description ??
    (error instanceof HttpError
      ? error.message
      : "Không thể tải hoặc đọc dữ liệu từ máy chủ. Vui lòng thử lại.");
  return (
    <div className={cn("p-4", className)}>
      <Alert
        variant="destructive"
        className="border-destructive/30 bg-destructive/5"
      >
        <AlertCircle aria-hidden="true" />
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>
          <p>{message}</p>
          {onRetry ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={retrying}
              onClick={onRetry}
            >
              {retrying ? "Đang tải lại…" : retryLabel}
            </Button>
          ) : null}
        </AlertDescription>
      </Alert>
    </div>
  );
}
