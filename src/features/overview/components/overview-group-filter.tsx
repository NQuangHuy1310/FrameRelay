"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import type { OverviewGroup } from "../overview-data";

export function OverviewGroupFilter({
  groups,
  value,
  onChange,
}: {
  groups: OverviewGroup[];
  value: string;
  onChange: (value: string) => void;
}) {
  const options = [
    { value: "all", label: "Tất cả nhóm" },
    ...groups.map((group) => ({ value: group.id, label: group.name })),
  ];
  return (
    <div className="flex w-full min-w-0 items-center gap-2.5 sm:mt-2 sm:w-auto">
      <label
        htmlFor="overview-group"
        className="shrink-0 text-xs font-medium whitespace-nowrap text-muted-foreground"
      >
        Phạm vi nhóm
      </label>
      <Select
        items={options}
        value={value}
        onValueChange={(next) => onChange(next ?? "all")}
      >
        <SelectTrigger
          id="overview-group"
          className="h-11 w-full min-w-44 flex-1 bg-card pr-2.5! pl-3.5! text-sm font-medium sm:w-56 sm:flex-none"
        >
          <SelectValue className="min-w-0 truncate" />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          align="end"
          sideOffset={6}
          className="max-w-[min(22rem,calc(100vw-2rem))] min-w-56 p-1"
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
    </div>
  );
}
