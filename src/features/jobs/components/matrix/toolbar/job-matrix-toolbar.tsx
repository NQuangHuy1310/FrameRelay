import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { JobMatrixNavigationButton } from "./job-matrix-navigation-button";
import { JobMatrixLegendPopover } from "./job-matrix-legend-popover";
import { JOB_MATRIX_FRAME_WINDOW } from "../../../const/job-matrix";
import type { JobDetails } from "../../../schemas";

type Props = {
  actions?: ReactNode;
  information?: ReactNode;
  catalog: { code: string; label: string }[];
  start: number;
  end: number;
  job: JobDetails["job"];
  loaded: number;
  onFrame: (frame: number) => void;
};

export function JobMatrixToolbar({
  actions,
  information,
  catalog,
  start,
  end,
  job,
  loaded,
  onFrame,
}: Props) {
  return (
    <div className="job-matrix-toolbar">
      <div className="min-w-0 flex-[1_1_320px] space-y-1">
        <p role="status">
          Frame {start}–{end} / {job.frameEnd - job.frameStart + 1} frame · Đã
          tải {loaded}
          {job.objectCount ? ` / ${job.objectCount}` : ""} ID
        </p>
        {information}
      </div>
      <TooltipProvider>
        <div className="job-matrix-actions">
          <JobMatrixNavigationButton
            label="Frame trước"
            icon={ChevronLeft}
            disabled={start === job.frameStart}
            onClick={() =>
              onFrame(Math.max(job.frameStart, start - JOB_MATRIX_FRAME_WINDOW))
            }
          />
          <JobMatrixNavigationButton
            label="Frame tiếp"
            icon={ChevronRight}
            disabled={end === job.frameEnd}
            onClick={() => onFrame(end + 1)}
          />
          <JobMatrixLegendPopover catalog={catalog} />
          {actions}
        </div>
      </TooltipProvider>
    </div>
  );
}
