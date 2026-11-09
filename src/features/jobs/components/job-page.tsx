"use client";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { PageLoading } from "@/shared/components/templates/page-loading";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { useJob, useErrorCatalog } from "../hooks/queries";
import { CreateTrackForm } from "./create-track-form";
import { TrackList } from "./track-list";

export function JobPage({
  jobId,
  children,
}: {
  jobId: string;
  children?: React.ReactNode;
}) {
  const query = useJob(jobId);
  const catalog = useErrorCatalog(query.data?.job.groupId);
  if (query.isPending) return <PageLoading label="Đang tải Job…" />;
  if (query.error)
    return (
      <section className="form-panel" role="alert">
        <p>{query.error.message}</p>
        <Button variant="outline" onClick={() => query.refetch()}>
          Thử lại
        </Button>
      </section>
    );
  const { job, people } = query.data;
  const name = (id: string) =>
    people.find((person) => person.id === id)?.name ?? "";
  return (
    <PageLayout
      header={
        <PageHeader
          title={job.name}
          description={`Annotator: ${name(job.annotatorMembershipId)} · QC: ${name(job.qcMembershipId)}`}
          navigation={
            <Link className="record-link" href={`/groups/${job.groupId}`}>
              ← Về nhóm
            </Link>
          }
          metadata={
            <p>
              Frame {job.frameStart}–{job.frameEnd} ·{" "}
              {job.frameEnd - job.frameStart + 1} frame
            </p>
          }
        />
      }
    >
      {children}
      <div className="content-columns">
        <TrackList jobId={job.id} />
        {query.data.isAnnotator ? <CreateTrackForm job={job} /> : null}
      </div>
      <section className="form-panel">
        <h2>Danh mục mã lỗi của nhóm</h2>
        {catalog.isPending ? (
          <ContentLoading label="Đang tải danh mục…" />
        ) : null}
        {catalog.error ? (
          <div role="alert">
            <p>{catalog.error.message}</p>
            <Button variant="outline" onClick={() => catalog.refetch()}>
              Thử lại
            </Button>
          </div>
        ) : null}
        <dl className="catalog-grid">
          {catalog.data?.map((entry) => (
            <div key={entry.code}>
              <dt>{entry.code}</dt>
              <dd>{entry.label}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PageLayout>
  );
}
