"use client";

import { useMemo } from "react";
import type { z } from "zod";
import type { GroupDetail } from "@/features/groups/schemas";
import type { jobSummarySchema } from "../schemas";

type Job = z.infer<typeof jobSummarySchema>;

export function useTaskWorkspace(
  jobs: Job[],
  group: GroupDetail,
  taskId: string,
) {
  const jobsByTask = useMemo(() => {
    const grouped = new Map<string, Job[]>();
    for (const job of jobs) {
      const entries = grouped.get(job.taskId);
      if (entries) entries.push(job);
      else grouped.set(job.taskId, [job]);
    }
    return grouped;
  }, [jobs]);
  const memberNames = useMemo(
    () => new Map(group.members.map((member) => [member.id, member.name])),
    [group.members],
  );
  return {
    jobsByTask,
    selectedJobs: jobsByTask.get(taskId) ?? [],
    memberNames,
  };
}
