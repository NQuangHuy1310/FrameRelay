import Link from "next/link";
import { BriefcaseBusiness, ChevronRight, Plus } from "lucide-react";
import type { GroupDetail } from "@/features/groups/schemas";
import { Button } from "@/shared/components/ui/button";
import type { z } from "zod";
import type { jobSummarySchema } from "../schemas";
import type { TaskSummary } from "../task-schemas";

type Job = z.infer<typeof jobSummarySchema>;
type Props = {
  tasks: TaskSummary[];
  jobs: Job[];
  active: TaskSummary;
  group: GroupDetail;
  onSelect: (id: string) => void;
  onCreateJob: () => void;
};

export function TaskWorkspace(props: Props) {
  const { active, group, onCreateJob } = props;
  const selectedJobs = props.jobs.filter((job) => job.taskId === active.id);
  return (
    <div className="grid min-w-0 md:min-h-80 md:grid-cols-[260px_minmax(0,1fr)]">
      <TaskNavigation {...props} />
      <div className="min-w-0 p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold wrap-anywhere">
              {active.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {selectedJobs.length} Job
            </p>
          </div>
          {group.isOwner ? (
            <Button
              variant="outline"
              className="min-h-11"
              onClick={onCreateJob}
            >
              <Plus aria-hidden="true" />
              Thêm Job
            </Button>
          ) : null}
        </div>
        {selectedJobs.length ? (
          <JobList jobs={selectedJobs} group={group} />
        ) : (
          <div className="flex flex-col items-center rounded-lg border border-dashed px-5 py-10 text-center">
            <BriefcaseBusiness
              className="mb-3 size-6 text-muted-foreground"
              aria-hidden="true"
            />
            <p className="text-sm font-medium">Task chưa có Job</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              {group.isOwner
                ? "Thêm Job và chọn Annotator, QC phụ trách."
                : "Chưa có Job trong phạm vi bạn được xem."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function TaskNavigation({ tasks, jobs, active, onSelect }: Props) {
  return (
    <nav
      aria-label="Chọn Task"
      className="min-w-0 space-y-1 border-b bg-muted/20 p-3 md:border-r md:border-b-0"
    >
      {tasks.map((task) => (
        <button
          key={task.id}
          type="button"
          aria-current={task.id === active.id ? "true" : undefined}
          onClick={() => onSelect(task.id)}
          className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-muted ${task.id === active.id ? "bg-primary/10 font-medium text-primary" : "text-foreground"}`}
        >
          <span className="min-w-0 flex-1 wrap-anywhere">{task.name}</span>
          <span className="text-xs text-muted-foreground">
            {jobs.filter((job) => job.taskId === task.id).length}
          </span>
          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
        </button>
      ))}
    </nav>
  );
}

function JobList({ jobs, group }: { jobs: Job[]; group: GroupDetail }) {
  const name = (id: string) =>
    group.members.find((member) => member.id === id)?.name ?? "—";
  return (
    <ul className="divide-y rounded-lg border">
      {jobs.map((job) => (
        <li key={job.id}>
          <Link
            href={`/jobs/${job.id}`}
            className="flex min-h-20 items-center justify-between gap-4 p-4 transition-colors hover:bg-muted/50 focus-visible:outline-ring"
          >
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold text-primary wrap-anywhere">
                {job.name}
              </p>
              <p className="text-xs text-muted-foreground">
                Frame {job.frameStart}–{job.frameEnd} ·{" "}
                {job.frameEnd - job.frameStart + 1} frame
              </p>
              <p className="text-xs text-muted-foreground wrap-anywhere">
                Annotator: {name(job.annotatorMembershipId)} · QC:{" "}
                {name(job.qcMembershipId)}
              </p>
            </div>
            <ChevronRight
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
