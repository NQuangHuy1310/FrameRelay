import { useCallback, useEffect, useMemo, useRef } from "react";
import type { GridApi, RowHeightParams } from "ag-grid-community";
import type { MatrixRow } from "../matrix-types";
import type { MatrixRowSizing } from "../components/matrix-track-cell";

export function useMatrixRowSizing(
  measure: MatrixRowSizing["measure"],
  enabled: boolean,
) {
  const heights = useMemo(() => new Map<string, number>(), []);
  const api = useRef<GridApi<MatrixRow> | null>(null);
  const getRowHeight = useCallback(
    (params: RowHeightParams<MatrixRow>) => {
      if (!params.data) return enabled ? 34 : 44;
      return (
        heights.get(params.data.id) ??
        measure?.(params.data, params.api) ??
        (enabled ? 34 : 44)
      );
    },
    [heights, measure, enabled],
  );
  useEffect(() => {
    if (api.current && !api.current.isDestroyed())
      api.current.resetRowHeights();
  }, [getRowHeight]);
  return {
    heights,
    measure,
    getRowHeight,
    setApi: (next: GridApi<MatrixRow>) => {
      api.current = next;
    },
  };
}
