"use client";
import type { GroupDetail } from "@/features/groups/schemas";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/components/ui/dialog";
import type { TaskSummary } from "../../task-schemas";
import { CreateTaskForm } from "../forms/create-task-form";
import { CreateJobForm } from "../forms/create-job-form";

export function TaskJobDialogs({
  group,
  active,
  dialog,
  onClose,
  onCreated,
}: {
  group: GroupDetail;
  active?: TaskSummary;
  dialog: "task" | "job" | null;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  return (
    <Dialog
      open={dialog !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl"
        style={
          dialog && typeof window !== "undefined"
            ? {
                maxHeight:
                  window.innerHeight /
                    (Number.parseFloat(getComputedStyle(document.body).zoom) ||
                      1) -
                  32,
              }
            : undefined
        }
      >
        <DialogHeader className="pr-8">
          <DialogTitle>
            {dialog === "task" ? "Tạo Task mới" : "Tạo Job mới"}
          </DialogTitle>
          <DialogDescription>
            {dialog === "task"
              ? "Tập hợp các Job cùng công việc vào một Task."
              : `Task: ${active?.name ?? ""}`}
          </DialogDescription>
        </DialogHeader>
        {dialog === "task" ? (
          <CreateTaskForm
            groupId={group.groupId}
            onCreated={onCreated}
            onCancel={onClose}
          />
        ) : null}
        {dialog === "job" && active ? (
          <CreateJobForm
            key={active.id}
            group={group}
            taskId={active.id}
            onCancel={onClose}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
