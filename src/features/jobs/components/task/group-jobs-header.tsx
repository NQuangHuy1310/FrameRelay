import { Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

type Props = {
  taskCount: number;
  jobCount: number;
  showCounts: boolean;
  isOwner: boolean;
  onCreateTask: () => void;
};

export function GroupJobsHeader({
  taskCount,
  jobCount,
  showCounts,
  isOwner,
  onCreateTask,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4 sm:px-6">
      <div>
        <h2 id="tasks-title" className="text-base font-semibold">
          Danh sách Task
        </h2>
        {showCounts ? (
          <p className="mt-1 text-sm text-muted-foreground">
            {taskCount} Task · {jobCount} Job
          </p>
        ) : null}
      </div>
      {isOwner ? (
        <Button className="min-h-11" onClick={onCreateTask}>
          <Plus aria-hidden="true" />
          Thêm Task
        </Button>
      ) : null}
    </div>
  );
}
