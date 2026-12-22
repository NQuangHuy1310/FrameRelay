"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { MatrixTarget } from "../matrix-target";
import type { GridApi } from "ag-grid-community";
import type { MatrixRow } from "@/features/qc-matrix/matrix-types";
import type { CellResult } from "@/features/qc-matrix/region-contract";
import type {
  JobReview,
  JobCell,
} from "@/features/qc-matrix/job-review-schemas";
import {
  useJobReview,
  useUpdateJobCell,
} from "@/features/qc-matrix/hooks/use-job-review";
import { JOB_MATRIX_FRAME_WINDOW } from "../const/job-matrix";
import {
  createJobReviewRowsSelector,
  mergeJobReviewPages,
} from "../job-matrix-rows";
import type { JobDetails } from "../schemas";
import type { WorkflowTrack } from "../workflow-schemas";
import { useJobMatrixFeedback } from "./use-job-matrix-feedback";
import { useAnnotationCellToggle } from "./use-annotation-cell-toggle";
import { useJobWorkflowMutation } from "./workflow-mutations";

export function useJobMatrix(job: JobDetails["job"], target?: MatrixTarget) {
  const navigation = useMatrixNavigation(job, target);
  const { start, end } = navigation;
  const infinite = useJobReview(job.id, start, end, target?.afterTrackId);
  const data = useMemo(
    () => mergeJobReviewPages(infinite.data?.pages),
    [infinite.data],
  );
  const query = {
    ...infinite,
    data,
    error: infinite.isFetchNextPageError ? null : infinite.error,
  };
  const [selection, setSelection] = useState<
    | {
        trackId: string;
        frame: number | null;
      }
    | undefined
  >(target ? { trackId: target.trackId, frame: target.frame } : undefined);
  const onFocusCell = useCallback((trackId: string, frame: number | null) => {
    setSelection((current) =>
      current?.trackId === trackId && current.frame === frame
        ? current
        : { trackId, frame },
    );
  }, []);
  const selectedTrack =
    data?.tracks.find((track) => track.id === selection?.trackId) ??
    data?.tracks[0];
  const selectedCell = data?.cells.find(
    (cell) =>
      selection?.trackId === selectedTrack?.id &&
      cell.trackId === selectedTrack?.id &&
      cell.frame === selection?.frame,
  );
  const trackActions = useTrackActions(job.id, data?.tracks ?? []);
  const cellActions = useCellActions(job.id, data, selectedCell);
  const feedback = useJobMatrixFeedback(
    trackActions.workflow,
    cellActions.cellMutation,
    data?.tracks ?? [],
  );
  const busy =
    trackActions.annotationPending ||
    trackActions.workflow.isPending ||
    cellActions.cellMutation.isPending;
  const selectRows = useMemo(() => createJobReviewRowsSelector(), []);
  const gridBusy = !!data?.isQc && busy;
  const rows = useMemo(
    () => selectRows(data, start, end, gridBusy),
    [selectRows, data, start, end, gridBusy],
  );
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } =
    infinite;
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetching && !isFetchNextPageError && !busy)
      void fetchNextPage({ cancelRefetch: false });
  }, [hasNextPage, isFetching, isFetchNextPageError, fetchNextPage, busy]);
  return {
    ...navigation,
    loadMore,
    loadMoreError: infinite.isFetchNextPageError ? infinite.error : null,
    retryLoadMore: () => void infinite.fetchNextPage({ cancelRefetch: false }),
    ...trackActions,
    ...cellActions,
    query,
    rows,
    selectedTrack,
    selectedFrame: selection?.frame ?? null,
    selectedCell,
    busy,
    ...feedback,
    reload: () => {
      void query.refetch();
    },
    onFocusCell,
  };
}

function useTrackActions(jobId: string, tracks: WorkflowTrack[]) {
  const workflow = useJobWorkflowMutation(jobId);
  const annotation = useAnnotationCellToggle(jobId, workflow, tracks);
  return {
    workflow,
    ...annotation,
    complete: (trackId: string, checked = true) => {
      const track = tracks.find((item) => item.id === trackId);
      if (
        track &&
        !workflow.isPending &&
        !annotation.annotationPending &&
        (checked || track.readyRanges.length)
      )
        workflow.mutate({
          type: "complete",
          trackId,
          revision: track.revision,
          state: checked ? "done" : "draft",
          ranges: checked ? undefined : track.readyRanges,
        });
    },
    send: () => {
      if (!workflow.isPending && !annotation.annotationPending)
        workflow.mutate({ type: "send", idempotencyKey: crypto.randomUUID() });
    },
  };
}

function useCellActions(
  jobId: string,
  data: JobReview | undefined,
  selectedCell: JobCell | undefined,
) {
  const cellMutation = useUpdateJobCell(jobId);
  const onCommit = (trackId: string, frame: string, result: CellResult) => {
    if (cellMutation.isPending || !data?.isQc) return;
    const cell = data.cells.find(
      (item) => item.trackId === trackId && item.frame === Number(frame),
    );
    cellMutation.mutate({
      action: "review",
      trackId,
      frame: Number(frame),
      revision: cell?.revision ?? 0,
      errorCodes: result.errorCodes,
    });
  };
  const correct = (action: "fix" | "verify") => {
    if (selectedCell && !cellMutation.isPending)
      cellMutation.mutate({
        action,
        trackId: selectedCell.trackId,
        frame: selectedCell.frame,
        revision: selectedCell.revision,
      });
  };
  return { cellMutation, onCommit, correct };
}

function useMatrixNavigation(job: JobDetails["job"], target?: MatrixTarget) {
  const api = useRef<GridApi<MatrixRow> | null>(null);
  const [start, setStart] = useState(target?.frame ?? job.frameStart);
  const end = Math.min(start + JOB_MATRIX_FRAME_WINDOW - 1, job.frameEnd);
  return {
    start,
    end,
    getGridApi: useCallback(() => api.current, []),
    onReady: useCallback(
      (grid: GridApi<MatrixRow> | null) => {
        api.current = grid;
        if (grid && target) {
          const node = grid.getRowNode(target.trackId);
          if (node?.rowIndex != null) {
            grid.ensureIndexVisible(node.rowIndex);
            grid.ensureColumnVisible(String(target.frame));
            grid.setFocusedCell(node.rowIndex, String(target.frame));
          }
        }
      },
      [target],
    ),
    onFrame: (frame: number) => {
      api.current?.stopEditing(true);
      setStart(Math.max(job.frameStart, Math.min(frame, job.frameEnd)));
    },
  };
}

export type JobMatrixModel = ReturnType<typeof useJobMatrix>;
