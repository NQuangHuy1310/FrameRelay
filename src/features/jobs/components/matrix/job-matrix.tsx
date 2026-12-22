"use client";

import { cn } from "@/shared/lib/utils";
import { useMemo } from "react";

import dynamic from "next/dynamic";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import type { JobMatrixModel } from "../../hooks/use-job-matrix";
import { QueryError } from "@/shared/components/molecules/query-error";
import type { JobDetails } from "../../schemas";
import "./job-matrix.css";
import { useJobCompletionColumns } from "./job-completion-column";
import { useJobNoteColumns } from "./job-note-columns";
import { JobMatrixLoadStatus } from "./job-matrix-load-status";
import { JobMatrixStatus } from "./actions/job-matrix-status";
import { JobMatrixToolbar } from "./toolbar/job-matrix-toolbar";

import { JobMatrixSummary } from "./toolbar/job-matrix-summary";

const Grid = dynamic(
  () =>
    import("@/features/qc-matrix/components/matrix-grid").then(
      (module) => module.MatrixGrid,
    ),
  {
    ssr: false,
    loading: () => <ContentLoading label="Đang tải bảng…" />,
  },
);

export function JobMatrix({
  job,
  matrix,
}: {
  job: JobDetails["job"];
  matrix: JobMatrixModel;
}) {
  const completionColumns = useJobCompletionColumns(matrix);
  const notes = useJobNoteColumns(job.id, matrix);
  const columns = useMemo(
    () => [...notes.columns, ...completionColumns],
    [notes.columns, completionColumns],
  );
  const { query, rows, start, end, onReady, onCommit, onFocusCell } = matrix;
  return (
    <section
      className={cn(
        "job-matrix flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden max-[760px]:overflow-y-auto rounded-lg border bg-card [&>p]:px-4 [&>p]:py-3 [&>:not(.job-matrix-table)]:shrink-0",
      )}
      aria-label="Bảng thông tin Job"
    >
      <JobMatrixToolbar
        matrix={matrix}
        information={
          <>
            <JobMatrixSummary matrix={matrix} />
            <JobMatrixLoadStatus matrix={matrix} />
          </>
        }
        job={job}
      />
      <JobMatrixStatus matrix={matrix} />
      {query.isPending ? <ContentLoading label="Đang tải Track…" /> : null}
      {query.error ? (
        <QueryError
          error={query.error}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      ) : null}
      {!query.error && query.data ? (
        <div
          className={cn(
            "job-matrix-table min-h-0 min-w-0 flex-1 px-3 pt-1 pb-0 max-[760px]:min-h-80",
          )}
        >
          <Grid
            rows={rows}
            measureRowHeight={notes.measureRowHeight}
            start={start}
            end={end}
            catalog={query.data.catalog}
            presentation="spreadsheet"
            fillContainer
            persisted
            hideClass
            trailingColumns={columns}
            readOnly={!query.data.isQc || matrix.busy}
            onFocusCell={onFocusCell}
            onActivateCell={
              query.data.isAnnotator
                ? (trackId, frame) => {
                    if (matrix.busy && !matrix.annotationPending) return;
                    if (matrix.feedback) matrix.dismiss();
                    matrix.toggleAnnotation(trackId, frame);
                  }
                : undefined
            }
            onReady={onReady}
            onLoadMore={matrix.loadMore}
            onCommit={onCommit}
          />
        </div>
      ) : null}
      {query.data ? (
        <div
          id="job-note-help"
          className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-1.5 text-xs text-muted-foreground"
        >
          <span>
            Ghi chú QC theo ID ·{" "}
            {
              query.data.notes.filter(
                (note) => note.role === "qc" && note.content,
              ).length
            }{" "}
            ghi chú
          </span>
          <span>
            {query.data.isQc
              ? "Nhập ghi chú để tự lưu · Kéo mép cột / hàng để chỉnh kích thước"
              : "Ghi chú do QC nhập theo từng ID"}
          </span>
        </div>
      ) : null}
    </section>
  );
}
