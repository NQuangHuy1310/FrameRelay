import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import type { WorkMode } from "../work-queue-schemas";

type Filters = { search: string; group: string; task: string };
const fields = [
  ["search", "Tìm Job, Task hoặc nhóm", "Nhập tên Job, Task hoặc nhóm"],
  ["group", "Lọc nhóm", "Nhập tên nhóm"],
  ["task", "Lọc Task", "Nhập tên Task"],
] as const;
export function WorkQueueFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (value: Filters) => void;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {fields.map(([key, label, placeholder]) => (
        <label key={key} className="grid gap-2 text-sm">
          {label}
          <Input
            className="min-h-11 border-border bg-card dark:border-input dark:bg-input/30"
            placeholder={placeholder}
            value={filters[key]}
            maxLength={120}
            onChange={(event) =>
              onChange({ ...filters, [key]: event.target.value })
            }
          />
        </label>
      ))}
    </div>
  );
}

const modes: [WorkMode, string][] = [
  ["action", "Cần tôi xử lý"],
  ["qc", "Cần QC"],
  ["fix", "Cần sửa"],
  ["sent", "Đã gửi"],
];
export function WorkQueueModes({
  mode,
  totals,
  onChange,
}: {
  mode: WorkMode;
  totals?: Record<WorkMode, number>;
  onChange: (mode: WorkMode) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Loại công việc"
    >
      {modes.map(([value, label]) => (
        <Button
          key={value}
          className={cn("min-h-11", mode !== value && "bg-card")}
          variant={mode === value ? "default" : "outline"}
          aria-pressed={mode === value}
          onClick={() => onChange(value)}
        >
          {label}
          {totals ? ` (${totals[value]})` : ""}
        </Button>
      ))}
    </div>
  );
}
