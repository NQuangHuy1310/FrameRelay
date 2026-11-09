import { ClipboardList } from "lucide-react";

export function GroupJobsEmptyState({ isOwner }: { isOwner: boolean }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center sm:py-20">
      <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
        <ClipboardList className="size-6" aria-hidden="true" />
      </span>
      <h3 className="text-base font-semibold">Chưa có Task</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        {isOwner
          ? "Tạo Task đầu tiên để chia công việc thành các Job và phân công Annotator, QC."
          : "Task sẽ xuất hiện khi bạn được phân công một Job trong nhóm."}
      </p>
    </div>
  );
}
