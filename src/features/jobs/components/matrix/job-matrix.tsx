"use client";

import dynamic from "next/dynamic";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { useJobMatrix } from "../../hooks/use-job-matrix";
import { QueryError } from "@/shared/components/molecules/query-error";
import type { JobDetails } from "../../schemas";
import "./job-matrix.css";
import { jobCompletionColumns } from "./job-completion-column";
import { JobMatrixLoadStatus } from "./job-matrix-load-status";
import { JobMatrixActions } from "./actions/job-matrix-actions";
import { JobMatrixToolbar } from "./toolbar/job-matrix-toolbar";

import { JobMatrixTools } from "./toolbar/job-matrix-tools";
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

export function JobMatrix({ job }: { job: JobDetails["job"] }) {
  const matrix = useJobMatrix(job);
  const { query, rows, start, end, onFrame, onReady, onCommit, onFocusCell } =
    matrix;
  return (
    <section className="job-matrix" aria-label="Bảng thông tin Job">
      <JobMatrixToolbar
        actions={<JobMatrixTools matrix={matrix} jobId={job.id} />}
        information={<JobMatrixSummary matrix={matrix} />}
        start={start}
        end={end}
        job={job}
        loaded={rows.length}
        catalog={query.data?.catalog ?? []}
        onFrame={onFrame}
      />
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
            persisted
            hideClass
            trailingColumns={jobCompletionColumns(matrix)}
            readOnly={!query.data.isQc || matrix.busy}
            onFocusCell={onFocusCell}
            onReady={onReady}
            onLoadMore={matrix.loadMore}
            onCommit={onCommit}
          />
        </div>
      ) : null}
      <JobMatrixLoadStatus matrix={matrix} />
      <JobMatrixActions matrix={matrix} />
    </section>
  );
}
