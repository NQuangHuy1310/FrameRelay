"use client";

import { useCallback, useEffect, useState } from "react";
import type { GridApi } from "ag-grid-community";
import type { MatrixRow } from "../matrix-types";

export function useMatrixLoadMore(rowCount: number, onLoadMore?: () => void) {
  const [api, setApi] = useState<GridApi<MatrixRow> | null>(null);
  const checkViewport = useCallback(() => {
    if (!api || api.isDestroyed() || !rowCount || api.getEditingCells().length)
      return;
    if (api.getLastDisplayedRowIndex() >= rowCount - 8) onLoadMore?.();
  }, [api, rowCount, onLoadMore]);
  useEffect(() => {
    const frame = requestAnimationFrame(checkViewport);
    return () => cancelAnimationFrame(frame);
  }, [checkViewport]);
  return { setApi, checkViewport };
}
