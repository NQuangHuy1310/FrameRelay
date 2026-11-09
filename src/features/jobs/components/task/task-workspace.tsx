"use client";

import type { GroupDetail } from "@/features/groups/schemas";
import type { z } from "zod";
import type { jobSummarySchema } from "../../schemas";
import { useTaskWorkspace } from "../../hooks/use-task-workspace";
import type { TaskSummary } from "../../task-schemas";

import { TaskNavigation } from "./task-navigation";
import { TaskHeader } from "./task-header";
import { TaskEmptyState } from "./task-empty-state";
import { JobList } from "./job-list";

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
  const { selectedJobs, jobsByTask, memberNames } = useTaskWorkspace(
    props.jobs,
    group,
    active.id,
  );
  return (
    <div className="grid min-w-0 md:min-h-80 md:grid-cols-[260px_minmax(0,1fr)]">
      <TaskNavigation
        tasks={props.tasks}
        jobsByTask={jobsByTask}
        active={active}
        onSelect={props.onSelect}
      />
      <div className="min-w-0 p-5 sm:p-6">
        <TaskHeader
          active={active}
          jobCount={selectedJobs.length}
          isOwner={group.isOwner}
          onCreateJob={onCreateJob}
        />
        {selectedJobs.length ? (
          <JobList
            jobs={selectedJobs}
            groupId={group.groupId}
            memberNames={memberNames}
          />
        ) : (
          <TaskEmptyState isOwner={group.isOwner} />
        )}
      </div>
    </div>
  );
}
