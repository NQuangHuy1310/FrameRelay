"use client";

import { useState } from "react";
import { History } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import type { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { useJobActivity } from "../hooks/use-job-activity";
import type { activityPageSchema } from "../schemas";

type Entry = z.infer<typeof activityPageSchema>["items"][number];
const labels: Record<Entry["action"], string> = {
  "track.completed": "Hoàn thành ID",
  "job.batch.updated": "Đổi ngưỡng gửi QC",
  "submission.sent": "Gửi QC",
  "qc.cell.updated": "Cập nhật kết quả QC",
  "correction.reported": "Báo đã sửa",
  "qc.correction.verified": "Xác nhận đã sửa",
  "feedback.sent": "Gửi phản hồi",
  "submission.resubmitted": "Gửi kiểm tra lại",
};
const resolutions: Record<string, string> = {
  none: "Không lỗi",
  open: "Cần sửa",
  fixed: "Đã sửa, chờ QC",
  verified: "QC đã xác nhận sửa",
};

export function JobActivityDialog({ jobId }: { jobId: string }) {
  const [open, setOpen] = useState(false);
  const { query, page, previous, next } = useJobActivity(jobId, open);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="size-9 pointer-coarse:size-11"
                  aria-label="Lịch sử thao tác"
                />
              }
            />
          }
        >
          <History aria-hidden="true" className="size-4" />
        </TooltipTrigger>
        <TooltipContent>Lịch sử thao tác</TooltipContent>
      </Tooltip>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Lịch sử thao tác</DialogTitle>
          <DialogDescription>
            Người thực hiện, thời điểm và thay đổi đã lưu của Job.
          </DialogDescription>
        </DialogHeader>
        {query.isPending ? <ContentLoading label="Đang tải lịch sử…" /> : null}
        {query.error ? (
          <div role="alert">
            <p>{query.error.message}</p>
            <Button onClick={() => void query.refetch()}>Thử lại</Button>
          </div>
        ) : null}
        {query.data?.items.length === 0 ? (
          <p>Chưa có thao tác được ghi nhận.</p>
        ) : null}
        <ol className="divide-y">
          {query.data?.items.map((entry) => (
            <ActivityEntry key={entry.id} entry={entry} />
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={previous}
            disabled={page === 1 || query.isFetching}
          >
            Trang trước
          </Button>
          <span>Trang {page}</span>
          <Button
            variant="outline"
            onClick={next}
            disabled={!query.data?.next || query.isFetching}
          >
            Trang tiếp
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ActivityEntry({ entry }: { entry: Entry }) {
  const detail = entry.after;
  const codes = (snapshot: Entry["after"]) =>
    Array.isArray(snapshot?.errorCodes)
      ? snapshot.errorCodes.join(", ") || "Không lỗi"
      : "Chưa QC";
  const resolution =
    typeof detail?.resolution === "string"
      ? resolutions[detail.resolution]
      : null;
  return (
    <li className="space-y-1 py-4 text-sm wrap-anywhere">
      <p className="font-medium">
        {entry.actorName} · {labels[entry.action]}
      </p>
      <time
        dateTime={entry.createdAt}
        className="text-xs text-muted-foreground"
      >
        {new Date(entry.createdAt).toLocaleString("vi-VN")}
      </time>
      {typeof detail?.trackKey === "string" ? (
        <p>
          ID {detail.trackKey}
          {typeof detail.frame === "number" ? ` · Frame ${detail.frame}` : ""}
        </p>
      ) : null}
      {Array.isArray(detail?.errorCodes) ? (
        <p>
          {codes(entry.before)} → {codes(detail)} · {resolution}
        </p>
      ) : null}
      {typeof detail?.qcBatchSize === "number" ? (
        <p>
          Ngưỡng: {String(entry.before?.qcBatchSize)} → {detail.qcBatchSize} ID
        </p>
      ) : null}
      {typeof detail?.trackCount === "number" ? (
        <p>{detail.trackCount} ID được gửi tới QC.</p>
      ) : null}
    </li>
  );
}
