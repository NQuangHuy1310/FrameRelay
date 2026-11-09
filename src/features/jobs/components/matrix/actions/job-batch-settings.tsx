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

import { JobBatchSettingsForm } from "../../forms/job-batch-settings-form";

type Props = { jobId: string; qcBatchSize: number; revision: number };

export function JobBatchSettings(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  data-icon-only
                  className="size-9 pointer-coarse:size-11"
                  aria-label="Ngưỡng gửi QC"
                />
              }
            />
          }
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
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
            Đủ số ID đã Done thì tự gửi. Annotator có thể gửi sớm phần còn lại.
            Thay ngưỡng không tự gửi các ID đang chờ.
          </PopoverDescription>
        </PopoverHeader>
        {open ? (
          <JobBatchSettingsForm {...props} onClose={() => setOpen(false)} />
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
