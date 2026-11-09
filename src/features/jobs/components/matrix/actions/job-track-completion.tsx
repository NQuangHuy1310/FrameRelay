import { Button } from "@/shared/components/ui/button";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";

export function JobTrackCompletion({ matrix }: { matrix: JobMatrixModel }) {
  const { selectedTrack, query, busy, selectedCell } = matrix;
  if (!query.data?.isAnnotator || !selectedTrack) return null;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="outline"
        disabled={busy || !query.data.doneCount}
        onClick={matrix.send}
      >
        Gửi các ID đã Done
      </Button>
      {selectedTrack.reviewOpen && selectedCell?.resolution === "open" ? (
        <Button disabled={busy} onClick={() => matrix.correct("fix")}>
          Đã sửa frame {selectedCell.frame}
        </Button>
      ) : null}
    </div>
  );
}
