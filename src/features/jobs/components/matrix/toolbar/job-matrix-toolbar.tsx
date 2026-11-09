import type { ReactNode } from "react";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import type { JobDetails } from "../../../schemas";
import type { JobMatrixModel } from "../../../hooks/use-job-matrix";
import { jobMatrixActionGroups } from "./job-matrix-action-groups";

type Props = {
  information?: ReactNode;
  job: JobDetails["job"];
  matrix: JobMatrixModel;
};

export function JobMatrixToolbar({ information, job, matrix }: Props) {
  const groups = jobMatrixActionGroups(job, matrix)
    .map((group) => ({
      ...group,
      actions: group.actions.filter((action) => action.visible),
    }))
    .filter((group) => group.actions.length);
  return (
    <div className="job-matrix-toolbar">
      <div className="min-w-0 flex-[1_1_320px] space-y-1">
        <p role="status">
          Frame {matrix.start}–{matrix.end} /{" "}
          {job.frameEnd - job.frameStart + 1} frame · Đã tải{" "}
          {matrix.rows.length}
          {job.objectCount ? ` / ${job.objectCount}` : ""} ID
        </p>
        {information}
      </div>
      <TooltipProvider>
        <div
          className="job-matrix-actions"
          role="group"
          aria-label="Thao tác bảng Job"
        >
          {groups.map((group) => (
            <div
              key={group.id}
              className="job-matrix-action-group"
              role="group"
              aria-label={group.label}
            >
              {group.actions.map((action) => (
                <span className="job-matrix-action-item" key={action.id}>
                  {action.content}
                </span>
              ))}
            </div>
          ))}
        </div>
      </TooltipProvider>
    </div>
  );
}
