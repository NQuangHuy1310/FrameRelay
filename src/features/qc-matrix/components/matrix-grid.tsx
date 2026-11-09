import { useMemo } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule,
  themeQuartz,
  type ColDef,
  type GridApi,
  type PostProcessPopupParams,
} from "ag-grid-community";
import type { CellResult } from "../region-contract";
import type { MatrixRow, ErrorCodeOption } from "../matrix-types";
import { ErrorCodeEditor } from "./error-code-editor";

const modules = [AllCommunityModule];
const theme = themeQuartz.withParams({
  fontFamily: '"Be Vietnam Pro", sans-serif',
  fontSize: 13,
  rowHeight: 44,
  headerHeight: 44,
  accentColor: "#174d45",
});
export function cellLabel(value: CellResult | undefined) {
  if (!value) return "— Không tồn tại";
  if (value.review === "pending") return "○ Chưa QC";
  return value.errorCodes.length
    ? `! ${value.errorCodes.join(", ")}`
    : "✓ Không lỗi";
}

type Props = {
  catalog: ErrorCodeOption[];
  rows: MatrixRow[];
  start: number;
  end: number;
  onCommit: (track: string, frame: string, result: CellResult) => void;
  onReady: (api: GridApi<MatrixRow> | null) => void;
};
export function MatrixGrid({
  catalog,
  rows,
  start,
  end,
  onCommit,
  onReady,
}: Props) {
  const columns = useMemo<ColDef<MatrixRow>[]>(
    () => [
      {
        field: "label",
        colId: "track",
        headerName: "Track",
        width: 190,
        editable: false,
      },
      ...Array.from(
        { length: end - start + 1 },
        (_, index): ColDef<MatrixRow> => {
          const frame = String(start + index);
          return {
            colId: frame,
            headerName: `F${frame}`,
            width: 140,
            cellDataType: false,
            valueGetter: ({ data }) => data?.cells[frame],
            valueSetter: ({ data, newValue }) => {
              data.cells[frame] = newValue;
              return true;
            },
            editable: ({ data }) => data?.cells[frame] !== undefined,
            valueFormatter: ({ value }) => cellLabel(value),
            suppressKeyboardEvent: ({ editing }) => editing,
            cellEditor: ErrorCodeEditor,
            cellEditorParams: { catalog },
            cellEditorPopup: true,
            cellEditorPopupPosition: "under",
          };
        },
      ),
    ],
    [start, end, catalog],
  );
  return (
    <div className="matrix-grid" aria-label="QC Matrix thử nghiệm">
      <AgGridReact<MatrixRow>
        modules={modules}
        theme={theme}
        rowData={rows}
        columnDefs={columns}
        onGridPreDestroyed={() => onReady(null)}
        getRowId={({ data }) => data.id}
        onGridReady={({ api }) => onReady(api)}
        defaultColDef={{
          sortable: false,
          resizable: true,
          suppressMovable: true,
        }}
        onCellValueChanged={({ data, column, newValue }) =>
          onCommit(data.id, column.getColId(), newValue)
        }
        postProcessPopup={positionEditorPopup}
        stopEditingWhenCellsLoseFocus
        onFirstDataRendered={({ api }) => {
          if (!api.getEditingCells().length)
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
