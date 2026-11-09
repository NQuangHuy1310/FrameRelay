"use client";

import { useState } from "react";
import { History } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { JobActivityFeed } from "./job-activity-feed";

export function JobActivityDialog({ jobId }: { jobId: string }) {
  const [open, setOpen] = useState(false);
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
                  data-icon-only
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
      <DialogContent className="flex h-[85dvh] min-h-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 border-b p-4 pr-12">
          <DialogTitle>Lịch sử thao tác</DialogTitle>
          <DialogDescription>
            Người thực hiện, thời điểm và thay đổi đã lưu của Job.
          </DialogDescription>
        </DialogHeader>
        {open ? <JobActivityFeed key={jobId} jobId={jobId} /> : null}
      </DialogContent>
    </Dialog>
  );
}
