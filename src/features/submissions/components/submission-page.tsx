"use client";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { useSubmission } from "../hooks/queries";
import { SUBMISSION_LABELS } from "../labels";

export function SubmissionPage({ submissionId, children }: { submissionId: string; children?: React.ReactNode }) {
  const query = useSubmission(submissionId);
  if (query.isPending) return <p role="status">Đang tải phạm vi gửi QC…</p>;
  if (query.error) return <section className="form-panel" role="alert">
    <p>{query.error.message}</p><Button variant="outline" onClick={() => query.refetch()}>Thử lại</Button>
  </section>;
  const { submission, items } = query.data;
  return <>
    <Link className="record-link" href={`/jobs/${submission.jobId}`}>← Về Job</Link>
    <div className="page-heading"><div>
      <p className="eyebrow">PHẦN VIỆC ĐÃ GỬI</p><h1>{submission.jobName}</h1>
      <p>{SUBMISSION_LABELS[submission.status]} · <time dateTime={submission.createdAt}>{new Date(submission.createdAt).toLocaleString("vi-VN")}</time></p>
    </div></div>
    <section className="form-panel workspace-section"><h2>Phạm vi lượt gửi</h2>
      <ul className="record-list">{items.map((item) => <li key={item.trackId}>
        <strong>Track {item.trackLabel}</strong>
        <p>{item.ranges.map((range) => `${range.start}–${range.end} (${range.end - range.start + 1} frame)`).join(", ")}</p>
      </li>)}</ul>
    </section>
    {children}
  </>;
}
