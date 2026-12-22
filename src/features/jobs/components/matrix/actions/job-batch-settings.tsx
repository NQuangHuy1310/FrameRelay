"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import type { JobReview } from "@/features/qc-matrix/job-review-schemas";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";
import { JobBatchSettingsForm } from "../../forms/job-batch-settings-form";
import { JobSendNow } from "./job-send-now";

type Props = { jobId: string; matrix: JobMatrixModel };

export function JobBatchSettings({ jobId, matrix }: Props) {
  const [open, setOpen] = useState(false);
  const { data } = matrix.query;
  if (!data) return null;
  const close = () => setOpen(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  className="min-h-11 gap-2 px-3"
                  aria-label="Ngưỡng gửi QC"
                />
              }
            />
          }
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          {data.isOwner ? (
            "Cấu hình batch"
          ) : (
            <span className="max-[760px]:hidden">Ngưỡng gửi</span>
          )}
        </TooltipTrigger>
        <TooltipContent>Ngưỡng gửi QC</TooltipContent>
      </Tooltip>
      <PopoverContent
        align="end"
        className="w-80 max-w-[calc(100vw-1.5rem)] max-h-[min(80dvh,var(--available-height))] overflow-y-auto p-4"
      >
        <PopoverHeader>
          <PopoverTitle>Ngưỡng gửi QC</PopoverTitle>
          <PopoverDescription>
            Đủ số ID hoàn thành toàn bộ frame thì tự gửi. ID làm dở chờ đến khi
            Annotator bấm Gửi luôn. Đổi ngưỡng không tự gửi các ID đang chờ.
          </PopoverDescription>
        </PopoverHeader>
        <BatchStatus data={data} />
        {data.isAnnotator ? (
          <div className="grid [&>button]:w-full">
            <JobSendNow matrix={matrix} onSend={close} />
          </div>
        ) : null}
        {open && data.isOwner ? (
          <JobBatchSettingsForm
            jobId={jobId}
            qcBatchSize={data.qcBatchSize}
            revision={data.workflowRevision}
            onClose={close}
          />
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

function BatchStatus({ data }: { data: JobReview }) {
  const partial = data.doneCount - data.batchReadyCount;
  return (
    <p className="text-sm tabular-nums">
      <strong className="font-medium">
        {data.batchReadyCount}/{data.qcBatchSize} ID đủ để tự gửi
      </strong>
      {partial > 0 ? (
        <span className="text-muted-foreground"> · {partial} ID làm dở</span>
      ) : null}
    </p>
  );
}
