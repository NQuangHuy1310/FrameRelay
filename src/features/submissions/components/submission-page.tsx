"use client";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { PageLoading } from "@/shared/components/templates/page-loading";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { useSubmission } from "../hooks/queries";
import { SUBMISSION_LABELS } from "../labels";

export function SubmissionPage({
  submissionId,
  children,
}: {
  submissionId: string;
  children?: React.ReactNode;
}) {
  const query = useSubmission(submissionId);
  if (query.isPending) return <PageLoading label="Đang tải phạm vi gửi QC…" />;
  if (query.error)
    return (
      <section className="form-panel" role="alert">
        <p>{query.error.message}</p>
        <Button variant="outline" onClick={() => query.refetch()}>
          Thử lại
        </Button>
      </section>
    );
  const { submission, items } = query.data;
  return (
    <PageLayout
      header={
        <PageHeader
          title={submission.jobName}
          navigation={
            <Link className="record-link" href={`/jobs/${submission.jobId}`}>
              ← Về Job
            </Link>
          }
          metadata={
            <p>
              {SUBMISSION_LABELS[submission.status]} ·{" "}
              <time dateTime={submission.createdAt}>
                {new Date(submission.createdAt).toLocaleString("vi-VN")}
              </time>
            </p>
          }
        />
      }
    >
      <section className="form-panel">
        <h2>Phạm vi lượt gửi</h2>
        <ul className="record-list">
          {items.map((item) => (
            <li key={item.trackId}>
              <strong>Track {item.trackLabel}</strong>
              <p>
                {item.ranges
                  .map(
                    (range) =>
                      `${range.start}–${range.end} (${range.end - range.start + 1} frame)`,
                  )
                  .join(", ")}
              </p>
            </li>
          ))}
        </ul>
      </section>
      {children}
    </PageLayout>
  );
}
