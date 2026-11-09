"use client";

import { PageLayout } from "@/shared/components/templates/page-layout";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLoading } from "@/shared/components/templates/page-loading";
import { QueryError } from "@/shared/components/molecules/query-error";
import { useJobWorkspace } from "../../hooks/use-job-workspace";
import { JobMatrix } from "../matrix/job-matrix";

export function JobWorkspace({ jobId }: { jobId: string }) {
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
  const { job } = query.data;

  return (
    <PageLayout
      className="job-workspace"
      header={
        <PageHeader
          title={job.name}
          description={`${job.objectCount ?? "Chưa khai báo"} object · ${job.frameEnd - job.frameStart + 1} frame · Frame ${job.frameStart}–${job.frameEnd}`}
        />
      }
    >
      <JobMatrix key={job.id} job={job} />
    </PageLayout>
  );
}
