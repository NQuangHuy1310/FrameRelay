"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ClipboardList, Plus } from "lucide-react";
import type { GroupDetail } from "@/features/groups/schemas";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { Button } from "@/shared/components/ui/button";
import { useJobs } from "../hooks/queries";
import { useTasks } from "../hooks/use-tasks";
import { TaskJobDialogs } from "./task-job-dialogs";
import { TaskWorkspace } from "./task-workspace";

export function GroupJobs({ group }: { group: GroupDetail }) {
  const tasks = useTasks(group.groupId);
  const jobs = useJobs(group.groupId);
  const params = useSearchParams();
  const [selected, setSelected] = useState(params.get("task") ?? "");
  const [dialog, setDialog] = useState<"task" | "job" | null>(null);
  const active =
    tasks.data?.find((task) => task.id === selected) ?? tasks.data?.[0];
  const error = tasks.error ?? jobs.error;
  const loading = tasks.isPending || jobs.isPending;
  return (
    <section
      className="overflow-hidden rounded-xl border bg-card"
      aria-labelledby="tasks-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4 sm:px-6">
        <div>
          <h2 id="tasks-title" className="text-base font-semibold">
            Danh sách Task
          </h2>
          {!loading && !error ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {tasks.data?.length ?? 0} Task · {jobs.data?.length ?? 0} Job
            </p>
          ) : null}
        </div>
        {group.isOwner ? (
          <Button className="min-h-11" onClick={() => setDialog("task")}>
            <Plus aria-hidden="true" />
            Thêm Task
          </Button>
        ) : null}
      </div>
      {loading ? (
        <div className="p-6">
          <ContentLoading label="Đang tải Task và Job…" />
        </div>
      ) : error ? (
        <div role="alert" className="space-y-3 p-6">
          <p>{error.message}</p>
          <Button
            variant="outline"
            onClick={() => {
              void tasks.refetch();
              void jobs.refetch();
            }}
          >
            Thử lại
          </Button>
        </div>
      ) : active ? (
        <TaskWorkspace
          tasks={tasks.data ?? []}
          jobs={jobs.data ?? []}
          active={active}
          group={group}
          onSelect={setSelected}
          onCreateJob={() => setDialog("job")}
        />
      ) : (
        <div className="flex flex-col items-center px-6 py-16 text-center sm:py-20">
          <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <ClipboardList className="size-6" aria-hidden="true" />
          </span>
          <h3 className="text-base font-semibold">Chưa có Task</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            {group.isOwner
              ? "Tạo Task đầu tiên để chia công việc thành các Job và phân công Annotator, QC."
              : "Task sẽ xuất hiện khi bạn được phân công một Job trong nhóm."}
          </p>
        </div>
      )}
      <TaskJobDialogs
        group={group}
        active={active}
        dialog={dialog}
        onClose={() => setDialog(null)}
        onCreated={(id) => {
          setSelected(id);
          setDialog(null);
        }}
      />
    </section>
  );
}
