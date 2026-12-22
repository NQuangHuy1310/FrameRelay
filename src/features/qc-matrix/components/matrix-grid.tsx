"use client";

import { useMemo } from "react";
import { cn } from "@/shared/lib/utils";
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
import { useMatrixRowSizing } from "../hooks/use-matrix-row-sizing";
import type { MatrixRowSizing } from "./matrix-track-cell";
import { matrixColumns } from "../matrix-columns";
import "./matrix.css";

const modules = [AllCommunityModule];
const defaultColDef: ColDef<MatrixRow> = {
  sortable: false,
  resizable: true,
  suppressMovable: true,
};
const getRowId = ({ data }: { data: MatrixRow }) => data.id;
const theme = themeQuartz.withParams({
  fontFamily: '"Be Vietnam Pro", sans-serif',
  fontSize: 13,
  rowHeight: 44,
  headerHeight: 44,
  accentColor: "var(--ring)",
  backgroundColor: "var(--card)",
  foregroundColor: "var(--foreground)",
  chromeBackgroundColor: "var(--muted)",
  borderColor: "var(--border)",
  browserColorScheme: "inherit",
});
const spreadsheetTheme = theme.withParams({
  rowHeight: 34,
  cellHorizontalPadding: 6,
  headerHeight: 40,
  headerBackgroundColor: "var(--matrix-header)",
  headerTextColor: "var(--matrix-header-text)",
  headerColumnBorder: { color: "#ffffff40" },
  headerColumnBorderHeight: "100%",
  headerColumnResizeHandleColor: "var(--matrix-header-text)",
  borderColor: "var(--border)",
  columnBorder: true,
  rowBorder: true,
});

type Props = {
  catalog: ErrorCodeOption[];
  measureRowHeight?: MatrixRowSizing["measure"];
  rows: MatrixRow[];
  start: number;
  end: number;
  presentation?: "default" | "spreadsheet";
  readOnly?: boolean;
  allowAbsentDrafts?: boolean;
  persisted?: boolean;
  hideClass?: boolean;
  fillContainer?: boolean;
  trailingColumns?: ColDef<MatrixRow>[];
  onActivateCell?: (trackId: string, frame: number) => void;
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
  onActivateCell,
  hideClass = false,
  fillContainer = false,
  trailingColumns,
  onLoadMore,
  measureRowHeight,
}: Props) {
  const sizing = useMatrixRowSizing(
    measureRowHeight,
    presentation === "spreadsheet",
  );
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
        rowSizing: { heights: sizing.heights, measure: sizing.measure },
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
      sizing.heights,
      sizing.measure,
    ],
  );
  return (
    <div
      className={cn(
        "matrix-grid w-full min-w-0",
        `matrix-grid-${presentation}`,
        fillContainer ? "h-full min-h-0" : "h-[560px]",
        !fillContainer &&
          presentation === "spreadsheet" &&
          "max-[600px]:h-[460px]",
      )}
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
        getRowHeight={sizing.getRowHeight}
        onColumnResized={({ api, finished }) => {
          if (finished) api.resetRowHeights();
        }}
        rowBuffer={5}
        animateRows={false}
        suppressRowVirtualisation={false}
        suppressColumnVirtualisation={false}
        onViewportChanged={loading.checkViewport}
        onModelUpdated={loading.checkViewport}
        onGridSizeChanged={loading.checkViewport}
        onCellEditingStopped={loading.checkViewport}
        readOnlyEdit={persisted}
        onCellClicked={({ data, column }) => {
          const id = column.getColId();
          if (data) {
            onFocusCell?.(data.id, /^\d+$/.test(id) ? Number(id) : null);
            if (/^\d+$/.test(id) && data.cells[id])
              onActivateCell?.(data.id, Number(id));
          }
        }}
        onCellKeyDown={(params) => {
          if (!("column" in params)) return;
          const { data, column, event } = params;
          const id = column.getColId();
          if (
            event &&
            "key" in event &&
            event.key === "Enter" &&
            data?.cells[id] &&
            /^\d+$/.test(id)
          )
            onActivateCell?.(data.id, Number(id));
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
        getRowId={getRowId}
        onGridReady={({ api }) => {
          api.setGridOption("popupParent", document.body);
          loading.setApi(api);
          sizing.setApi(api);
          onReady?.(api);
        }}
        defaultColDef={defaultColDef}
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
