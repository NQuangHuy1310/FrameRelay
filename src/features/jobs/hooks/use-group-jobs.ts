"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useJobs, useTasks } from "./queries";

export function useGroupJobs(groupId: string) {
  const tasks = useTasks(groupId);
  const jobs = useJobs(groupId);
  const params = useSearchParams();
  const [selected, setSelected] = useState(params.get("task") ?? "");
  const [dialog, setDialog] = useState<"task" | "job" | null>(null);
  const active =
    tasks.data?.find((task) => task.id === selected) ?? tasks.data?.[0];
  const retry = () => {
    void tasks.refetch();
    void jobs.refetch();
  };
  const onCreated = (id: string) => {
    setSelected(id);
    setDialog(null);
  };
  return {
    tasks: tasks.data ?? [],
    jobs: jobs.data ?? [],
    active,
    dialog,
    error: tasks.error ?? jobs.error,
    loading: tasks.isPending || jobs.isPending,
    onSelect: setSelected,
    onCreateTask: () => setDialog("task"),
    onCreateJob: () => setDialog("job"),
    onClose: () => setDialog(null),
    onCreated,
    retry,
  };
}
