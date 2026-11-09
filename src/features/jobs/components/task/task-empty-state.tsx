import { BriefcaseBusiness } from "lucide-react";

export function TaskEmptyState({ isOwner }: { isOwner: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed px-5 py-10 text-center">
      <BriefcaseBusiness
        className="mb-3 size-6 text-muted-foreground"
        aria-hidden="true"
      />
      <p className="text-sm font-medium">Task chưa có Job</p>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        {isOwner
          ? "Thêm Job và chọn Annotator, QC phụ trách."
          : "Chưa có Job trong phạm vi bạn được xem."}
      </p>
    </div>
  );
}
