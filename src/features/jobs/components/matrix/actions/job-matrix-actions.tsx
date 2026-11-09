import { Button } from "@/shared/components/ui/button";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";
import { JobMatrixFeedback } from "./job-matrix-feedback";
import { JobTrackCompletion } from "./job-track-completion";

type Props = { matrix: JobMatrixModel };

export function JobMatrixActions({ matrix }: Props) {
  const { query, selectedCell, busy } = matrix;
  const data = query.data;
  if (!data || query.error) return null;
  if (matrix.feedback)
    return (
      <JobMatrixFeedback
        feedback={matrix.feedback}
        onDismiss={matrix.dismiss}
        onReload={matrix.reload}
        reloading={query.isFetching}
      />
    );
  const canComplete = data.isAnnotator && !!matrix.selectedTrack;
  const canVerify =
    data.isQc &&
    matrix.selectedTrack?.reviewOpen &&
    selectedCell?.resolution === "fixed";
  if (!canComplete && !canVerify && !busy && !matrix.saved) return null;
  return (
    <div className="job-matrix-footer space-y-3 border-t p-3 sm:px-4">
      <JobTrackCompletion matrix={matrix} />
      {data.isQc &&
      matrix.selectedTrack?.reviewOpen &&
      selectedCell?.resolution === "fixed" ? (
        <Button disabled={busy} onClick={() => matrix.correct("verify")}>
          Xác nhận đã sửa frame {selectedCell.frame}
        </Button>
      ) : null}
      {busy ? (
        <p role="status" className="text-sm">
          Đang lưu thay đổi…
        </p>
      ) : null}
      {!busy && matrix.saved ? (
        <p role="status" className="text-sm">
          Đã lưu thay đổi.
        </p>
      ) : null}
    </div>
  );
}
