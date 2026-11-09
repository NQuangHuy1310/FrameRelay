import { Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import type { TaskSummary } from "../../task-schemas";

type Props = {
  active: TaskSummary;
  jobCount: number;
  isOwner: boolean;
  onCreateJob: () => void;
};

export function TaskHeader({ active, jobCount, isOwner, onCreateJob }: Props) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-lg font-semibold wrap-anywhere">{active.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{jobCount} Job</p>
      </div>
      {isOwner ? (
        <Button variant="outline" className="min-h-11" onClick={onCreateJob}>
          <Plus aria-hidden="true" />
          Thêm Job
        </Button>
      ) : null}
    </div>
  );
}
