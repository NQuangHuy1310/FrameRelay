import Link from "next/link";
import { AlertCircle } from "lucide-react";
import {
  Alert,
  AlertTitle,
  AlertDescription,
} from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import type { getJobActionFeedback } from "../../../job-action-feedback";

type Props = {
  feedback: ReturnType<typeof getJobActionFeedback>;
  onDismiss: () => void;
  onReload: () => void;
  reloading: boolean;
};

export function JobMatrixFeedback({
  feedback,
  onDismiss,
  onReload,
  reloading,
}: Props) {
  return (
    <div className="job-matrix-footer job-matrix-feedback border-t p-3 sm:px-4">
      <Alert
        variant="destructive"
        className="flex min-h-0 flex-col gap-2 border-destructive/30 bg-destructive/5"
        aria-atomic="true"
      >
        <div className="min-h-0 overflow-y-auto">
          <AlertTitle className="flex items-start gap-2">
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {feedback.title}
          </AlertTitle>
          <AlertDescription className="mt-1 space-y-1 [&_p:not(:last-child)]:mb-0">
            <p>{feedback.message}</p>
            <p>{feedback.hint}</p>
          </AlertDescription>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {feedback.href ? (
            <Link
              href={feedback.href}
              aria-label="Xem lượt đang chờ QC"
              className="inline-flex min-h-11 items-center rounded-lg border border-destructive/30 px-3 text-sm font-medium underline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Xem lượt chờ QC
            </Link>
          ) : (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={reloading}
              onClick={onReload}
            >
              {reloading ? "Đang tải lại…" : "Tải lại dữ liệu"}
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            className="min-h-11"
            onClick={onDismiss}
            aria-label="Đóng thông báo lỗi"
          >
            Đóng
          </Button>
        </div>
      </Alert>
    </div>
  );
}
