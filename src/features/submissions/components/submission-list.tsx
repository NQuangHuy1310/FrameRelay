import Link from "next/link";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import type { submissionPageSchema } from "../schemas";
import { SUBMISSION_LABELS } from "../labels";

export function SubmissionList({
  data,
  after,
  onPage,
}: {
  data?: z.infer<typeof submissionPageSchema>;
  after?: string;
  onPage: (after?: string) => void;
}) {
  return (
    <>
      {data?.items.length === 0 ? (
        <p>Chưa có lượt gửi trong phạm vi này.</p>
      ) : null}
      <ul className="record-list">
        {data?.items.map((submission) => (
          <li key={submission.id}>
            <Link
              className="record-link"
              href={`/submissions/${submission.id}`}
            >
              {submission.jobName} · Mở lượt gửi
            </Link>
            <p>
              {SUBMISSION_LABELS[submission.status]} ·{" "}
              <time dateTime={submission.createdAt}>
                {new Date(submission.createdAt).toLocaleString("vi-VN")}
              </time>
            </p>
          </li>
        ))}
      </ul>
      <div className="role-controls">
        {after ? (
          <Button variant="outline" onClick={() => onPage(undefined)}>
            Trang mới nhất
          </Button>
        ) : null}
        {data?.next ? (
          <Button variant="outline" onClick={() => onPage(data.next!)}>
            Lượt gửi cũ hơn
          </Button>
        ) : null}
      </div>
    </>
  );
}
