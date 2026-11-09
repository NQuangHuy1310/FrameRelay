"use client";
import type { GroupDetail } from "@/features/groups/schemas";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { useGroupJobs } from "../../hooks/use-group-jobs";
import { QueryError } from "@/shared/components/molecules/query-error";
import { TaskJobDialogs } from "./task-job-dialogs";
import { TaskWorkspace } from "./task-workspace";

import { GroupJobsHeader } from "./group-jobs-header";
import { GroupJobsEmptyState } from "./group-jobs-empty-state";

export function GroupJobs({ group }: { group: GroupDetail }) {
  const {
    tasks,
    jobs,
    active,
    error,
    loading,
    dialog,
    onSelect,
    onCreateTask,
    onCreateJob,
    onClose,
    onCreated,
    retry,
  } = useGroupJobs(group.groupId);
  return (
    <section
      className="overflow-hidden rounded-xl border bg-card"
      aria-labelledby="tasks-title"
    >
      <GroupJobsHeader
        taskCount={tasks.length}
        jobCount={jobs.length}
        showCounts={!loading && !error}
        isOwner={group.isOwner}
        onCreateTask={onCreateTask}
      />
      {loading ? (
        <div className="p-6">
          <ContentLoading label="Đang tải Task và Job…" />
        </div>
      ) : error ? (
        <QueryError error={error} onRetry={retry} className="space-y-3 p-6" />
      ) : active ? (
        <TaskWorkspace
          tasks={tasks}
          jobs={jobs}
          active={active}
          group={group}
          onSelect={onSelect}
          onCreateJob={onCreateJob}
        />
      ) : (
        <GroupJobsEmptyState isOwner={group.isOwner} />
      )}
      <TaskJobDialogs
        group={group}
        active={active}
        dialog={dialog}
        onClose={onClose}
        onCreated={onCreated}
      />
    </section>
  );
}
