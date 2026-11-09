"use client";

import { useMemo } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule,
  themeQuartz,
  type GridApi,
  type ColDef,
  type PostProcessPopupParams,
} from "ag-grid-community";
import type { CellResult } from "../region-contract";
import type { MatrixRow, ErrorCodeOption } from "../matrix-types";
import { useMatrixLoadMore } from "../hooks/use-matrix-load-more";
import { matrixColumns } from "../matrix-columns";
import "./matrix.css";

const modules = [AllCommunityModule];
const theme = themeQuartz.withParams({
  fontFamily: '"Be Vietnam Pro", sans-serif',
  fontSize: 13,
  rowHeight: 44,
  headerHeight: 44,
  accentColor: "#174d45",
});
const spreadsheetTheme = theme.withParams({
  rowHeight: 34,
  cellHorizontalPadding: 6,
  headerHeight: 40,
  headerBackgroundColor: "#24577f",
  headerTextColor: "#ffffff",
  borderColor: "#dce3e5",
  columnBorder: true,
  rowBorder: true,
});

type Props = {
  catalog: ErrorCodeOption[];
  rows: MatrixRow[];
  start: number;
  end: number;
  presentation?: "default" | "spreadsheet";
  readOnly?: boolean;
  allowAbsentDrafts?: boolean;
  persisted?: boolean;
  hideClass?: boolean;
  trailingColumns?: ColDef<MatrixRow>[];
  onFocusCell?: (trackId: string, frame: number | null) => void;
  onCommit?: (track: string, frame: string, result: CellResult) => void;
  onLoadMore?: () => void;
  onReady?: (api: GridApi<MatrixRow> | null) => void;
};
export function MatrixGrid({
  catalog,
  rows,
  start,
  end,
  onCommit,
  onReady,
  presentation = "default",
  readOnly = false,
  allowAbsentDrafts = false,
  persisted = false,
  onFocusCell,
  hideClass = false,
  trailingColumns,
  onLoadMore,
}: Props) {
  const loading = useMatrixLoadMore(rows.length, onLoadMore);
  const columns = useMemo(
    () => [
      ...matrixColumns({
        start,
        end,
        catalog,
        readOnly,
        presentation,
        allowAbsentDrafts,
        persisted,
        hideClass,
      }),
      ...(trailingColumns ?? []),
    ],
    [
      start,
      end,
      catalog,
      readOnly,
      presentation,
      allowAbsentDrafts,
      persisted,
      hideClass,
      trailingColumns,
    ],
  );
  return (
    <div
      className={`matrix-grid matrix-grid-${presentation}`}
      aria-label={
        presentation === "spreadsheet"
          ? "Ma trận Track theo frame"
          : "QC Matrix thử nghiệm"
      }
    >
      <AgGridReact<MatrixRow>
        modules={modules}
        theme={presentation === "spreadsheet" ? spreadsheetTheme : theme}
        rowData={rows}
        rowBuffer={5}
        suppressRowVirtualisation={false}
        suppressColumnVirtualisation={false}
        onViewportChanged={loading.checkViewport}
        onModelUpdated={loading.checkViewport}
        onGridSizeChanged={loading.checkViewport}
        onCellEditingStopped={loading.checkViewport}
        readOnlyEdit={persisted}
        onCellClicked={({ data, column }) => {
          const id = column.getColId();
          if (data)
            onFocusCell?.(data.id, /^\d+$/.test(id) ? Number(id) : null);
        }}
        onCellEditRequest={({ data, column, newValue }) =>
          onCommit?.(data.id, column.getColId(), newValue)
        }
        onCellFocused={({ api, rowIndex, column }) => {
          if (rowIndex === null || !column) return;
          const row = api.getDisplayedRowAtIndex(rowIndex)?.data;
          const id = typeof column === "string" ? column : column.getColId();
          if (row) onFocusCell?.(row.id, /^\d+$/.test(id) ? Number(id) : null);
        }}
        columnDefs={columns}
        onGridPreDestroyed={() => onReady?.(null)}
        getRowId={({ data }) => data.id}
        onGridReady={({ api }) => {
          api.setGridOption("popupParent", document.body);
          loading.setApi(api);
          onReady?.(api);
        }}
        defaultColDef={{
          sortable: false,
          resizable: true,
          suppressMovable: true,
        }}
        onCellValueChanged={({ data, column, newValue }) =>
          onCommit?.(data.id, column.getColId(), newValue)
        }
        postProcessPopup={positionEditorPopup}
        overlayNoRowsTemplate="<span>Chưa có Track trong Job này.</span>"
        enableBrowserTooltips
        singleClickEdit={presentation === "spreadsheet"}
        stopEditingWhenCellsLoseFocus
        onFirstDataRendered={({ api }) => {
          if (!readOnly && rows.length && !api.getEditingCells().length)
            api.setFocusedCell(0, String(start));
        }}
      />
    </div>
  );
}

function positionEditorPopup({ ePopup, type }: PostProcessPopupParams) {
  if (type !== "popupCellEditor") return;
  const zoom = Number(getComputedStyle(document.body).zoom) || 1;
  if (zoom === 1 && innerWidth >= 600) return;
  ePopup.style.position = "fixed";
  ePopup.style.left = `${12 / zoom}px`;
  ePopup.style.top = `${12 / zoom}px`;
  ePopup.style.width = `${Math.min(340, (innerWidth - 24) / zoom)}px`;
  ePopup.style.setProperty(
    "--matrix-editor-height",
    `${(innerHeight - 24) / zoom}px`,
  );
}
