import { useRef, useState } from "react";
import type { ICellRendererParams } from "ag-grid-community";
import type { MatrixRow } from "../matrix-types";

export type MatrixRowSizing = {
  heights: Map<string, number>;
  measure?: (
    row: MatrixRow,
    api: ICellRendererParams<MatrixRow>["api"],
  ) => number;
};
const MIN_HEIGHT = 34;
const MAX_HEIGHT = 600;

export function MatrixTrackCell({
  value,
  data,
  node,
  api,
  sizing,
}: ICellRendererParams<MatrixRow, string> & { sizing: MatrixRowSizing }) {
  const drag = useRef<{ y: number; height: number } | null>(null);
  const [height, setHeight] = useState(node.rowHeight ?? MIN_HEIGHT);
  if (!data) return null;
  const apply = (next: number) => {
    const value = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, next));
    sizing.heights.set(data.id, value);
    node.setRowHeight(value);
    api.onRowHeightChanged();
    setHeight(value);
  };
  const reset = () => {
    sizing.heights.delete(data.id);
    const next = sizing.measure?.(data, api) ?? MIN_HEIGHT;
    node.setRowHeight(next);
    api.onRowHeightChanged();
    setHeight(next);
  };
  return (
    <div className="relative h-full text-left">
      {value}
      <div
        role="separator"
        tabIndex={0}
        aria-orientation="horizontal"
        aria-label={`Chiều cao ID ${data.label}`}
        aria-valuemin={MIN_HEIGHT}
        aria-valuemax={MAX_HEIGHT}
        aria-valuenow={height}
        title="Kéo để chỉnh chiều cao · Nhấp đúp để tự vừa nội dung"
        className="absolute -right-1.5 -bottom-px -left-1.5 z-10 h-2 cursor-row-resize touch-none hover:bg-ring/25 focus-visible:bg-ring/25 focus-visible:outline-1 focus-visible:outline-ring"
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={reset}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          drag.current = {
            y: event.clientY,
            height: node.rowHeight ?? MIN_HEIGHT,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current)
            apply(drag.current.height + event.clientY - drag.current.y);
        }}
        onPointerUp={(event) => {
          drag.current = null;
          event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onKeyDown={(event) => {
          if (event.key === "Home") {
            event.preventDefault();
            reset();
          }
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            event.stopPropagation();
            apply(
              (node.rowHeight ?? MIN_HEIGHT) +
                (event.key === "ArrowUp" ? -8 : 8),
            );
          }
        }}
      />
    </div>
  );
}
