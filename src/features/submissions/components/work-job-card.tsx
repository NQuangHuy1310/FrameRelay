"use client";
import Link from "next/link";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { cn } from "@/shared/lib/utils";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { submissionPageSchema } from "../schemas";
import { SUBMISSION_LABELS } from "../labels";
import type { WorkJob } from "../work-queue-schemas";

export function WorkJobCard({ job, userId }: { job: WorkJob; userId: string }) {
  const [expanded, setExpanded] = useState(false);
  const path = `/groups/${job.groupId}/jobs/${job.id}`;
  return (
    <article
      className="min-w-0 space-y-4 rounded-xl border bg-card p-4 sm:p-5"
      aria-label={job.name}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-sm text-muted-foreground">
            {job.groupName} / {job.taskName}
          </p>
          <h2 className="break-words text-base font-semibold">{job.name}</h2>
          <p className="text-sm text-muted-foreground">
            Annotator: {job.annotatorName} · QC: {job.qcName}
          </p>
        </div>
        <Link
          className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
          href={job.target ? `${path}?work=${job.isQc ? "qc" : "fix"}` : path}
        >
          Mở Job{job.target ? " · phần cần xử lý" : ""}
        </Link>
      </div>
      <JobCounts job={job} />
      <p className="text-xs text-muted-foreground">
        Lượt gửi đầu tiên:{" "}
        <time dateTime={job.sentAt}>
          {new Date(job.sentAt).toLocaleString("vi-VN")}
        </time>
      </p>
      <Button
        variant="ghost"
        className="min-h-11"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {job.submissionCount} lượt gửi · {expanded ? "Ẩn" : "Xem"} lịch sử
      </Button>
      {expanded ? <WorkJobHistory jobId={job.id} userId={userId} /> : null}
    </article>
  );
}

export function WorkJobHistory({
  jobId,
  userId,
}: {
  jobId: string;
  userId: string;
}) {
  const query = useInfiniteQuery({
    queryKey: ["submissions", "queue-history", userId, jobId],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      requestJson(
        `/api/jobs/${jobId}/submissions${pageParam ? `?after=${pageParam}` : ""}`,
        submissionPageSchema,
        { signal },
      ),
    getNextPageParam: (page) => page.next ?? undefined,
  });
  return (
    <div className="space-y-3 border-t pt-3">
      {query.isPending ? <p role="status">Đang tải lượt gửi…</p> : null}
      {query.data?.pages
        .flatMap((page) => page.items)
        .map((item) => (
          <p key={item.id} className="text-sm">
            <Link
              className="text-primary underline underline-offset-4"
              href={`/submissions/${item.id}`}
            >
              Xem phạm vi lượt gửi ·{" "}
              {new Date(item.createdAt).toLocaleString("vi-VN")}
            </Link>{" "}
            · {SUBMISSION_LABELS[item.status]}
          </p>
        ))}
      {query.error ? (
        <p role="alert">
          Không tải được lịch sử.{" "}
          <Button
            variant="outline"
            onClick={() =>
              void (query.isFetchNextPageError
                ? query.fetchNextPage()
                : query.refetch())
            }
          >
            Thử lại
          </Button>
        </p>
      ) : null}
      {query.hasNextPage ? (
        <Button
          variant="outline"
          disabled={query.isFetching}
          onClick={() => void query.fetchNextPage()}
        >
          Lượt gửi cũ hơn
        </Button>
      ) : null}
    </div>
  );
}

function JobCounts({ job }: { job: WorkJob }) {
  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-3">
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
