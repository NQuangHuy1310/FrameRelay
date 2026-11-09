import { ChevronRight } from "lucide-react";
import type { z } from "zod";
import type { jobSummarySchema } from "../../schemas";
import type { TaskSummary } from "../../task-schemas";

type Job = z.infer<typeof jobSummarySchema>;

export function TaskNavigation({
  tasks,
  jobsByTask,
  active,
  onSelect,
}: {
  tasks: TaskSummary[];
  active: TaskSummary;
  onSelect: (id: string) => void;
} & {
  jobsByTask: ReadonlyMap<string, Job[]>;
}) {
  return (
    <nav
      aria-label="Chọn Task"
      className="min-w-0 space-y-1 border-b bg-muted/20 p-3 md:border-r md:border-b-0"
    >
      {tasks.map((task) => (
        <button
          key={task.id}
          type="button"
          aria-current={task.id === active.id ? "true" : undefined}
          onClick={() => onSelect(task.id)}
          className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-muted ${task.id === active.id ? "bg-primary/10 font-medium text-primary" : "text-foreground"}`}
        >
          <span className="min-w-0 flex-1 wrap-anywhere">{task.name}</span>
          <span className="text-xs text-muted-foreground">
            {jobsByTask.get(task.id)?.length ?? 0}
          </span>
          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
        </button>
      ))}
    </nav>
  );
}
