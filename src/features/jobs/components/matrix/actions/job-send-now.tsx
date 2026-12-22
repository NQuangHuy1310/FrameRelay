import { Button } from "@/shared/components/ui/button";
import { LoaderCircle, Send } from "lucide-react";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";

type Props = { matrix: JobMatrixModel; onSend?: () => void };

export function JobSendNow({ matrix, onSend }: Props) {
  const { query, busy } = matrix;
  const sending =
    matrix.workflow.isPending && matrix.workflow.variables?.type === "send";
  if (!query.data?.isAnnotator) return null;
  const { doneCount } = query.data;
  return (
    <Button
      type="button"
      className="min-h-11 gap-2 px-3"
      aria-label="Gửi luôn tới QC"
      aria-busy={sending}
      title={
        doneCount
          ? `Gửi phần đã hoàn thành của ${doneCount} ID tới QC`
          : "Chưa có phần hoàn thành để gửi"
      }
      disabled={busy || !doneCount}
      onClick={() => {
        matrix.send();
        onSend?.();
      }}
    >
      {sending ? (
        <LoaderCircle
          aria-hidden="true"
          size={16}
          className="motion-safe:animate-spin"
        />
      ) : (
        <Send aria-hidden="true" size={16} />
      )}
      Gửi luôn
      <span className="rounded bg-current/10 px-1.5 text-xs tabular-nums">
        {doneCount}
      </span>
    </Button>
  );
}
