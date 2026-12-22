import { countRangeFrames, subtractRanges } from "../../annotation-progress";
import { memo, useLayoutEffect, useMemo, useRef } from "react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import type { MatrixRow } from "@/features/qc-matrix/matrix-types";
import { Checkbox } from "@/shared/components/ui/checkbox";
import type { JobMatrixModel } from "../../hooks/use-job-matrix";

type ProgressValue = {
  id: string;
  label: string;
  ready: number;
  sent: number;
  complete: boolean;
  annotator: boolean;
  disabled: boolean;
  saving: boolean;
};
type Props = ICellRendererParams<MatrixRow, ProgressValue> & {
  onComplete: (id: string, checked: boolean) => void;
};

function sameProgress(a?: ProgressValue, b?: ProgressValue) {
  return (
    a === b ||
    (!!a &&
      !!b &&
      a.id === b.id &&
      a.label === b.label &&
      a.ready === b.ready &&
      a.sent === b.sent &&
      a.complete === b.complete &&
      a.annotator === b.annotator &&
      a.disabled === b.disabled &&
      a.saving === b.saving)
  );
}

const ProgressCell = memo(
  function ProgressCell({ value, onComplete }: Props) {
    if (!value) return null;
    const summary = value.saving
      ? "Đang lưu…"
      : value.ready
        ? `${value.ready} chờ gửi`
        : value.sent
          ? `${value.sent} đã gửi QC`
          : "Chưa làm";
    const instruction = value.complete
      ? value.ready
        ? "Bỏ tích để đưa phần chờ gửi về chưa làm. Phần đã gửi QC được giữ nguyên."
        : "ID đã gửi QC đầy đủ, không thể bỏ tích."
      : "Tích để hoàn thành tất cả; chọn lẻ bằng cách bấm trực tiếp từng ô.";
    const title = `${value.ready} frame chờ gửi QC · ${value.sent} frame đã gửi QC. ${instruction}`;
    if (!value.annotator)
      return (
        <span className="block truncate text-xs" title={title}>
          {summary}
        </span>
      );
    return (
      <label
        className="flex h-full min-w-0 items-center gap-2 text-xs"
        title={title}
        onClick={(event) => event.stopPropagation()}
      >
        <Checkbox
          aria-label={`Hoàn thành toàn bộ ID ${value.label}`}
          checked={value.complete}
          disabled={value.disabled}
          onCheckedChange={(checked) => onComplete(value.id, checked)}
        />
        <span className="min-w-0 truncate" data-slot="annotation-summary">
          {summary}
        </span>
      </label>
    );
  },
  (previous, next) =>
    sameProgress(previous.value ?? undefined, next.value ?? undefined) &&
    previous.onComplete === next.onComplete,
);

export function useJobCompletionColumns(
  matrix: JobMatrixModel,
): ColDef<MatrixRow>[] {
  const snapshot = useRef(matrix);
  const { getGridApi } = matrix;
  useLayoutEffect(() => {
    snapshot.current = matrix;
    const api = getGridApi();
    if (api && !api.isDestroyed())
      api.refreshCells({ columns: ["completion"] });
  }, [matrix, getGridApi]);
  return useMemo(
    () => [
      {
        colId: "completion",
        headerName: "Hoàn thành",
        pinned: "right",
        lockPinned: true,
        initialWidth: 140,
        minWidth: 80,
        cellDataType: false,
        editable: false,
        resizable: true,
        valueGetter: ({ data }) => progressValue(snapshot.current, data?.id),
        equals: sameProgress,
        cellRenderer: ProgressCell,
        cellRendererParams: {
          onComplete: (id: string, checked: boolean) =>
            snapshot.current.complete(id, checked),
        },
        suppressKeyboardEvent: ({ event }) =>
          event.key === " " || event.key === "Enter",
      },
    ],
    [],
  );
}

function progressValue(
  matrix: JobMatrixModel,
  id?: string,
): ProgressValue | undefined {
  const track = matrix.query.data?.tracks.find((item) => item.id === id);
  if (!track) return undefined;
  const complete = !subtractRanges(track.ranges, [
    ...track.readyRanges,
    ...track.sentRanges,
  ]).length;
  return {
    id: track.id,
    label: track.trackKey,
    ready: countRangeFrames(track.readyRanges),
    sent: countRangeFrames(track.sentRanges),
    complete,
    annotator: !!matrix.query.data?.isAnnotator,
    disabled:
      matrix.busy ||
      (complete && !track.readyRanges.length) ||
      !!matrix.feedback,
    saving:
      matrix.workflow.isPending &&
      matrix.workflow.variables?.type === "complete" &&
      matrix.workflow.variables.trackId === track.id,
  };
}
