"use client";

import type { MatrixTarget } from "../../matrix-target";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLoading } from "@/shared/components/templates/page-loading";
import { QueryError } from "@/shared/components/molecules/query-error";
import type { JobDetails } from "../../schemas";
import { useJobMatrix } from "../../hooks/use-job-matrix";
import { JobAnnotationProgress } from "./job-annotation-progress";
import { useJobWorkspace } from "../../hooks/use-job-workspace";
import { JobMatrix } from "../matrix/job-matrix";

export function JobWorkspace({
  jobId,
  target,
}: {
  jobId: string;
  target?: MatrixTarget;
}) {
  const { query, loading } = useJobWorkspace(jobId);
  if (loading) return <PageLoading label="Đang tải Job…" />;
  if (query.error)
    return (
      <QueryError
        error={query.error}
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  if (!query.data) return null;
  return (
    <JobWorkspaceContent
      key={`${query.data.job.id}:${JSON.stringify(target)}`}
      job={query.data.job}
      target={target}
    />
  );
}

function JobWorkspaceContent({
  job,
  target,
}: {
  job: JobDetails["job"];
  target?: MatrixTarget;
}) {
  const matrix = useJobMatrix(job, target);
  const { data, error } = matrix.query;

  return (
    <PageLayout
      variant="workspace"
      className="job-workspace sm:[&_.page-header>div]:items-center max-[760px]:[&_.page-header_h1]:text-lg"
      header={
        <PageHeader
          title={job.name}
          actions={
            data && !error ? (
              <JobAnnotationProgress {...data.annotationSummary} />
            ) : null
          }
          description={`${job.objectCount ?? "Chưa khai báo"} object · ${job.frameEnd - job.frameStart + 1} frame · Frame ${job.frameStart}–${job.frameEnd}`}
        />
      }
    >
      <JobMatrix job={job} matrix={matrix} />
    </PageLayout>
  );
}
