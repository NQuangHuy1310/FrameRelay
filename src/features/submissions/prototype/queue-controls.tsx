import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { NativeSelect } from "@/shared/components/ui/native-select";
import { JOBS, VIEWERS, matchesMode, type QueueMode } from "./fixture";

export const MODES: [QueueMode, string][] = [
  ["action", "Cần tôi xử lý"],
  ["qc", "Cần QC"],
  ["fix", "Cần sửa"],
  ["sent", "Đã gửi"],
];

export function ViewerControl({
  viewer,
  onChange,
}: {
  viewer: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid min-w-0 gap-2 text-sm">
      Tài khoản minh họa
      <NativeSelect
        className="w-full [&_select]:min-h-11"
        value={viewer}
        onChange={(event) => onChange(event.target.value)}
      >
        {VIEWERS.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}

export function QueueFilters({
  search,
  group,
  onSearch,
  onGroup,
}: {
  search: string;
  group: string;
  onSearch: (value: string) => void;
  onGroup: (value: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
      <label className="grid gap-2 text-sm">
        Tìm tên Job, Task hoặc nhóm
        <Input
          className="min-h-11"
          value={search}
          placeholder="Ví dụ: Đường ven sông"
          onChange={(event) => onSearch(event.target.value)}
        />
      </label>
      <label className="grid gap-2 text-sm">
        Nhóm
        <NativeSelect
          className="w-full [&_select]:min-h-11"
          value={group}
          onChange={(event) => onGroup(event.target.value)}
        >
          <option value="">Tất cả nhóm</option>
          <option value="Lidar">Lidar</option>
          <option value="Camera">Camera</option>
        </NativeSelect>
      </label>
    </div>
  );
}

export function QueueModes({
  viewer,
  mode,
  jobs,
  onChange,
}: {
  viewer: string;
  mode: QueueMode;
  jobs: typeof JOBS;
  onChange: (value: QueueMode) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Loại công việc"
    >
      {MODES.map(([value, label]) => (
        <Button
          key={value}
          className="min-h-11"
          variant={mode === value ? "default" : "outline"}
          aria-pressed={mode === value}
          onClick={() => onChange(value)}
        >
          {label} (
          {jobs.filter((job) => matchesMode(job, viewer, value)).length})
        </Button>
      ))}
    </div>
  );
}
