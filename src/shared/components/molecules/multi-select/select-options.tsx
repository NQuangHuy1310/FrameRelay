import type { MouseEventHandler } from "react";
import { ComboboxItem, ComboboxList } from "@/shared/components/ui/combobox";
import { OptionActions } from "./option-actions";
import type { MultiSelectOptionItem } from "./types";

type Props = {
  options: MultiSelectOptionItem[];
  onActionMouseDown: MouseEventHandler<HTMLButtonElement>;
};

export function SelectOptions({ options, onActionMouseDown }: Props) {
  return (
    <ComboboxList className="space-y-1 p-1.5">
      {options.map((option) => (
        <div
          key={option.value}
          className="flex min-w-0 items-center gap-2 rounded-[6px] pr-2 hover:bg-muted/40"
        >
          <ComboboxItem
            value={option.value}
            className="min-h-14 min-w-0 flex-1 gap-3 rounded-[6px] py-2.5 pl-2 data-selected:bg-primary/5 data-highlighted:bg-primary/8 data-disabled:opacity-100"
            disabled={option.disabled}
          >
            <span
              aria-hidden="true"
              className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium ${option.disabledReason ? "bg-muted text-muted-foreground" : "bg-primary/8 text-primary"}`}
            >
              {option.initials}
            </span>
            <span className="min-w-0 space-y-0.5">
              <span className="block truncate text-sm font-medium">
                {option.label}
              </span>
              {option.description ? (
                <span className="block truncate text-xs text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </ComboboxItem>
          <OptionActions
            option={option}
            onActionMouseDown={onActionMouseDown}
          />
        </div>
      ))}
    </ComboboxList>
  );
}
