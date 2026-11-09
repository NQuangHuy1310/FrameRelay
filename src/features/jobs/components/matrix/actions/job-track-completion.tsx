import { Button } from "@/shared/components/ui/button";
import { LoaderCircle, Send } from "lucide-react";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";

export function JobTrackCompletion({ matrix }: { matrix: JobMatrixModel }) {
  const { selectedTrack, query, busy } = matrix;
  const sending =
    matrix.workflow.isPending && matrix.workflow.variables?.type === "send";
  if (!query.data?.isAnnotator || !selectedTrack) return null;
  return (
    <>
      <Button
        className="min-h-11 gap-2 px-3"
        aria-label="Gửi QC các ID đã Done"
        aria-busy={sending}
        title={
          query.data.doneCount
            ? `Gửi ${query.data.doneCount} ID đã Done tới QC`
            : "Chưa có ID đã Done để gửi"
        }
        disabled={busy || !query.data.doneCount}
        onClick={matrix.send}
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
        Gửi QC
        <span className="rounded bg-current/10 px-1.5 text-xs tabular-nums">
          {query.data.doneCount}
        </span>
      </Button>
    </>
  );
}
