import type { ColDef, ICellRendererParams } from "ag-grid-community";
import type { MatrixRow } from "@/features/qc-matrix/matrix-types";
import { Checkbox } from "@/shared/components/ui/checkbox";
import type { JobMatrixModel } from "../../hooks/use-job-matrix";

type Props = ICellRendererParams<MatrixRow> & { matrix: JobMatrixModel };

function CompletionCell({ data, matrix }: Props) {
  const track = matrix.query.data?.tracks.find((item) => item.id === data?.id);
  if (!track) return null;
  const state = track.annotationState;
  const saving =
    matrix.workflow.isPending &&
    matrix.workflow.variables?.type === "complete" &&
    matrix.workflow.variables.trackId === track.id;
  if (!matrix.query.data?.isAnnotator)
    return (
      <span className="text-xs">
        {state === "submitted"
          ? "Đã gửi QC"
          : state === "done"
            ? "Chờ gửi"
            : "Chưa xong"}
      </span>
    );
  return (
    <label
      className="flex h-full cursor-pointer items-center gap-2 text-xs"
      onClick={(event) => event.stopPropagation()}
    >
      <Checkbox
        aria-label={`Hoàn thành toàn bộ ID ${track.trackKey}`}
        checked={state !== "draft"}
        disabled={matrix.busy || state !== "draft" || !!matrix.feedback}
        onCheckedChange={(checked) => {
          if (checked) matrix.complete(track.id);
        }}
      />
      <span>
        {saving
          ? "Đang lưu…"
          : state === "submitted"
            ? "Đã gửi QC"
            : state === "done"
              ? "Chờ gửi"
              : "Xong"}
      </span>
    </label>
  );
}

export function jobCompletionColumns(
  matrix: JobMatrixModel,
): ColDef<MatrixRow>[] {
  return [
    {
      colId: "completion",
      headerName: "Hoàn thành",
      pinned: "right",
      lockPinned: true,
      width: 126,
      minWidth: 116,
      editable: false,
      resizable: false,
      cellRenderer: CompletionCell,
      cellRendererParams: { matrix },
      suppressKeyboardEvent: ({ event }) =>
        event.key === " " || event.key === "Enter",
    },
  ];
}
