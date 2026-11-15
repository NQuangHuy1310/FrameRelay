import { ChevronDown } from "lucide-react";
import type { PreviewJob } from "./fixture";
import { ScopePreview } from "./scope-preview";

export function QueueJobCard({
  job,
  viewer,
}: {
  job: PreviewJob;
  viewer: string;
}) {
  return (
    <article
      className="min-w-0 rounded-xl border bg-card p-4 sm:p-5"
      aria-label={job.name}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <p className="text-sm text-muted-foreground">
            {job.group} / {job.task}
          </p>
          <h2 className="break-words text-base font-semibold">{job.name}</h2>
          <p className="text-sm text-muted-foreground">
            Annotator: {job.annotator} · QC: {job.qc}
          </p>
        </div>
        <ScopePreview job={job} viewer={viewer} />
      </div>
      <JobCounts job={job} />
      <p className="text-xs text-muted-foreground">
        {job.wait} · chưa đủ lịch sử để xác định lúc bắt đầu chờ
      </p>
      <SubmissionHistory job={job} />
    </article>
  );
}

function JobCounts({ job }: { job: PreviewJob }) {
  return (
    <dl className="my-4 grid gap-3 text-sm sm:grid-cols-3">
      <div>
        <dt className="text-muted-foreground">Cần QC lần đầu</dt>
        <dd className="text-lg font-semibold">{job.firstReview} ô</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Chờ xác nhận sửa</dt>
        <dd className="text-lg font-semibold">{job.fixed} ô</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Lỗi chưa báo sửa</dt>
        <dd className="text-lg font-semibold">{job.open} ô</dd>
      </div>
    </dl>
  );
}

function SubmissionHistory({ job }: { job: PreviewJob }) {
  return (
    <details className="group mt-4 border-t pt-2">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring">
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
        {job.submissions.length} lượt gửi · xem lịch sử và phạm vi
      </summary>
      <ol className="space-y-2 pt-2 text-sm">
        {job.submissions.map((submission) => (
          <li
            key={submission.number}
            className="flex flex-wrap justify-between gap-2 rounded-lg bg-muted/50 p-3"
          >
            <span>
              Lượt {submission.number} · {submission.scope}
            </span>
            <span className="text-muted-foreground">{submission.status}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}
