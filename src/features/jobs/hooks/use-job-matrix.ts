"use client";

import { useCallback, useMemo, useRef, useState } from "react";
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
import { createJobReviewRows, mergeJobReviewPages } from "../job-matrix-rows";
import type { JobDetails } from "../schemas";
import type { WorkflowTrack } from "../workflow-schemas";
import { useJobMatrixFeedback } from "./use-job-matrix-feedback";
import { useJobWorkflowMutation } from "./workflow-mutations";

export function useJobMatrix(job: JobDetails["job"]) {
  const navigation = useMatrixNavigation(job);
  const { start, end } = navigation;
  const infinite = useJobReview(job.id, start, end);
  const data = useMemo(
    () => mergeJobReviewPages(infinite.data?.pages),
    [infinite.data],
  );
  const query = {
    ...infinite,
    data,
    error: infinite.isFetchNextPageError ? null : infinite.error,
  };
  const [selection, setSelection] = useState<{
    trackId: string;
    frame: number | null;
  }>();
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
    trackActions.workflow.isPending || cellActions.cellMutation.isPending;
  const rows = useMemo(
    () => createJobReviewRows(data, start, end, busy),
    [data, start, end, busy],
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
    selectedCell,
    busy,
    ...feedback,
    reload: () => {
      void query.refetch();
    },
    onFocusCell: (trackId: string, frame: number | null) =>
      setSelection({ trackId, frame }),
  };
}

function useTrackActions(jobId: string, tracks: WorkflowTrack[]) {
  const workflow = useJobWorkflowMutation(jobId);
  return {
    workflow,
    complete: (trackId: string) => {
      const track = tracks.find((item) => item.id === trackId);
      if (track && !workflow.isPending)
        workflow.mutate({
          type: "complete",
          trackId: track.id,
          revision: track.revision,
        });
    },
    send: () => {
      if (!workflow.isPending)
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

function useMatrixNavigation(job: JobDetails["job"]) {
  const api = useRef<GridApi<MatrixRow> | null>(null);
  const [start, setStart] = useState(job.frameStart);
  const end = Math.min(start + JOB_MATRIX_FRAME_WINDOW - 1, job.frameEnd);
  return {
    start,
    end,
    onReady: (grid: GridApi<MatrixRow> | null) => {
      api.current = grid;
    },
    onFrame: (frame: number) => {
      api.current?.stopEditing(true);
      setStart(Math.max(job.frameStart, Math.min(frame, job.frameEnd)));
    },
  };
}

export type JobMatrixModel = ReturnType<typeof useJobMatrix>;
