import type { ColDef } from "ag-grid-community";
import type { CellResult } from "./region-contract";
import type { MatrixRow, ErrorCodeOption } from "./matrix-types";
import {
  MatrixTrackCell,
  type MatrixRowSizing,
} from "./components/matrix-track-cell";
import { ErrorCodeEditor } from "./components/error-code-editor";

type Options = {
  start: number;
  end: number;
  catalog: ErrorCodeOption[];
  rowSizing?: MatrixRowSizing;
  readOnly: boolean;
  allowAbsentDrafts?: boolean;
  persisted?: boolean;
  hideClass?: boolean;
  presentation: "default" | "spreadsheet";
};

export function cellLabel(value: CellResult | undefined, compact = false) {
  if (!value) return compact ? "" : "— Không tồn tại";
  if (value.review === "pending") return compact ? "○" : "○ Chưa QC";
  if (compact) return value.errorCodes.length ? value.errorCodes.join("") : "✓";
  return value.errorCodes.length
    ? `! ${value.errorCodes.join(", ")}`
    : "✓ Không lỗi";
}

export function matrixCellClass(value: CellResult | undefined) {
  if (!value) return "";
  if (value.review === "pending") return "matrix-pending";
  if (!value.errorCodes.length) return "matrix-clear";
  return value.errorCodes.length === 1 ? "matrix-single" : "matrix-multiple";
}

function identityColumns(
  compact: boolean,
  hideClass = false,
  rowSizing?: MatrixRowSizing,
): ColDef<MatrixRow>[] {
  const columns: ColDef<MatrixRow>[] = [
    {
      field: "label",
      colId: "track",
      headerName: compact ? "ID" : "Track",
      initialWidth: compact ? 64 : 190,
      minWidth: compact ? 48 : 80,
      cellRenderer: compact && rowSizing ? MatrixTrackCell : undefined,
      cellRendererParams: { sizing: rowSizing },
      suppressKeyboardEvent: ({ event }) =>
        event.target instanceof HTMLElement &&
        event.target.getAttribute("role") === "separator",
      editable: false,
      pinned: compact ? "left" : undefined,
    },
  ];
  if (compact && !hideClass)
    columns.push({
      field: "className",
      headerName: "Class",
      pinned: "left",
      initialWidth: 150,
      minWidth: 100,
    });
  return columns;
}

export function matrixColumns(options: Options): ColDef<MatrixRow>[] {
  const {
    start,
    end,
    catalog,
    readOnly,
    presentation,
    allowAbsentDrafts = false,
  } = options;
  const compact = presentation === "spreadsheet";
  return [
    ...identityColumns(compact, options.hideClass, options.rowSizing),
    ...Array.from(
      { length: end - start + 1 },
      (_, index): ColDef<MatrixRow> => {
        const frame = String(start + index);
        return {
          colId: frame,
          headerName: compact ? frame : `F${frame}`,
          headerTooltip: `Frame ${frame}`,
          headerClass: compact
            ? `matrix-frame-header${Math.floor(Number(frame) / 10) % 2 ? " matrix-frame-header-alternate" : ""}`
            : undefined,
          initialWidth: compact ? 48 : 140,
          minWidth: compact ? 32 : undefined,
          initialFlex: compact ? 1 : undefined,
          cellDataType: false,
          valueGetter: ({ data }) => data?.cells[frame],
          valueSetter: ({ data, newValue }) => {
            data.cells[frame] = newValue;
            return true;
          },
          editable: ({ data }) =>
            !readOnly &&
            !!data &&
            data.editable !== false &&
            (!data.editableFrames || data.editableFrames.includes(frame)) &&
            (allowAbsentDrafts || data.cells[frame] !== undefined),
          valueFormatter: ({ value, data }) => {
            const annotation = data?.annotations?.[frame];
            if (annotation === "draft") return "·";
            if (annotation === "done") return "✓";
            const resolution = data?.resolutions?.[frame];
            const prefix =
              resolution === "fixed"
                ? "↻ "
                : resolution === "verified"
                  ? "✓ "
                  : "";
            return `${prefix}${cellLabel(value, compact)}`;
          },
          cellClass: ({ value, data }) => {
            const annotation = data?.annotations?.[frame];
            if (annotation === "draft") return "matrix-annotation-draft";
            if (annotation === "done") return "matrix-annotation-done";
            const resolution = data?.resolutions?.[frame];
            if (resolution === "fixed") return "matrix-fixed";
            if (resolution === "verified") return "matrix-verified";
            return compact ? matrixCellClass(value) : "";
          },
          tooltipValueGetter: ({ value, data }) => {
            const annotation = data?.annotations?.[frame];
            if (annotation === "draft")
              return `Frame ${frame}: Chưa làm · Bấm hoặc Enter để hoàn thành`;
            if (annotation === "done")
              return `Frame ${frame}: Hoàn thành, chờ gửi QC · Bấm hoặc Enter để hoàn tác`;
            const resolution = data?.resolutions?.[frame];
            const suffix =
              resolution === "fixed"
                ? " · Đã sửa, chờ QC"
                : resolution === "verified"
                  ? " · QC đã xác nhận sửa"
                  : "";
            return `Frame ${frame}: ${cellLabel(value)}${suffix}`;
          },
          suppressKeyboardEvent: ({ editing }) => editing,
          cellEditor: ErrorCodeEditor,
          cellEditorParams: { catalog, persisted: options.persisted },
          cellEditorPopup: true,
          cellEditorPopupPosition: "under",
        };
      },
    ),
  ];
}
