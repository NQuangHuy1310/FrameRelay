"use client";

import type { MatrixTarget } from "../../matrix-target";
import dynamic from "next/dynamic";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { useJobMatrix } from "../../hooks/use-job-matrix";
import { QueryError } from "@/shared/components/molecules/query-error";
import type { JobDetails } from "../../schemas";
import "./job-matrix.css";
import { useJobCompletionColumns } from "./job-completion-column";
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
  target,
}: {
  job: JobDetails["job"];
  target?: MatrixTarget;
}) {
  const matrix = useJobMatrix(job, target);
  const completionColumns = useJobCompletionColumns(matrix);
  const { query, rows, start, end, onReady, onCommit, onFocusCell } = matrix;
  return (
    <section className="job-matrix" aria-label="Bảng thông tin Job">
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
        <div className="job-matrix-table">
          <Grid
            rows={rows}
            start={start}
            end={end}
            catalog={query.data.catalog}
            presentation="spreadsheet"
            fillContainer
            persisted
            hideClass
            trailingColumns={completionColumns}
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
    </section>
  );
}
