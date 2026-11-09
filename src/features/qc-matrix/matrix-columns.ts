import type { ColDef } from "ag-grid-community";
import type { CellResult } from "./region-contract";
import type { MatrixRow, ErrorCodeOption } from "./matrix-types";
import { ErrorCodeEditor } from "./components/error-code-editor";

type Options = {
  start: number;
  end: number;
  catalog: ErrorCodeOption[];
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
): ColDef<MatrixRow>[] {
  const columns: ColDef<MatrixRow>[] = [
    {
      field: "label",
      colId: "track",
      headerName: compact ? "ID" : "Track",
      width: compact ? 100 : 190,
      minWidth: 80,
      editable: false,
      pinned: compact ? "left" : undefined,
    },
  ];
  if (compact && !hideClass)
    columns.push({
      field: "className",
      headerName: "Class",
      pinned: "left",
      width: 150,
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
    ...identityColumns(compact, options.hideClass),
    ...Array.from(
      { length: end - start + 1 },
      (_, index): ColDef<MatrixRow> => {
        const frame = String(start + index);
        return {
          colId: frame,
          headerName: compact ? frame : `F${frame}`,
          width: compact ? 48 : 140,
          minWidth: compact ? 44 : undefined,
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
            (allowAbsentDrafts || data.cells[frame] !== undefined),
          valueFormatter: ({ value, data }) => {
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
            const resolution = data?.resolutions?.[frame];
            if (resolution === "fixed") return "matrix-fixed";
            if (resolution === "verified") return "matrix-verified";
            return compact ? matrixCellClass(value) : "";
          },
          tooltipValueGetter: ({ value, data }) => {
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
