import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { activityActions } from "../activity-presentation";
import type { ActivityAction } from "../schemas";

const actionOptions = [
  { value: "all", label: "Tất cả thao tác" },
  ...Object.entries(activityActions).map(([value, { label }]) => ({
    value,
    label,
  })),
];

type FilterProps = {
  value: ActivityAction | "all";
  total: number | undefined;
  onChange: (value: ActivityAction | "all") => void;
  actors: { id: string; name: string }[];
  actorId: string;
  onActorChange: (value: string) => void;
};

export function JobActivityFilter({
  value,
  onChange,
  total,
  actors,
  actorId,
  onActorChange,
}: FilterProps) {
  const actorOptions = [
    { value: "", label: "Tất cả người thực hiện" },
    ...actors.map((actor) => ({ value: actor.id, label: actor.name })),
  ];
  return (
    <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
      <FilterSelect
        label="Lọc theo thao tác"
        value={value}
        options={actionOptions}
        onChange={(next) => onChange(next as ActivityAction | "all")}
      />
      <div className="col-start-1 row-start-2 min-w-0 sm:col-start-2 sm:row-start-1">
        <FilterSelect
          label="Lọc theo người thực hiện"
          value={actorId}
          options={actorOptions}
          onChange={onActorChange}
        />
      </div>
      <span
        role="status"
        aria-label="Tổng số thao tác"
        className="col-start-2 row-span-2 row-start-1 shrink-0 text-xs text-muted-foreground tabular-nums sm:col-start-3 sm:row-span-1"
      >
        {total === undefined
          ? "Đang đếm…"
          : `${total.toLocaleString("vi-VN")} thao tác`}
      </span>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(next) => {
        if (next !== null && options.some((option) => option.value === next))
          onChange(next);
      }}
    >
      <SelectTrigger aria-label={label} className="h-11 w-full min-w-0">
        <SelectValue className="min-w-0 truncate" />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        align="start"
        sideOffset={6}
        className="p-1"
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="min-h-9 cursor-pointer px-3 pr-8"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
