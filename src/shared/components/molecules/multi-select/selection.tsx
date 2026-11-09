import type { Ref } from "react";
import { ComboboxChips } from "@/shared/components/ui/combobox";
import { SelectedChip } from "./selected-chip";
import { AddTrigger } from "./add-trigger";
import type { MultiSelectProps } from "./types";

type Props = Pick<
  MultiSelectProps,
  "value" | "selectedLabels" | "placeholder" | "inputProps"
> & { anchor: Ref<HTMLDivElement>; addLabel: string };

export function MultiSelectSelection({ anchor, addLabel, ...props }: Props) {
  return (
    <ComboboxChips
      ref={anchor}
      className="min-h-11 w-full items-center gap-2 rounded-[8px] bg-background px-1.5 py-1"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
      }}
    >
      <div
        className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Các mục đã chọn; cuộn ngang để xem thêm"
      >
        {!props.value.length ? (
          <span className="truncate px-1.5 text-sm text-muted-foreground">
            {props.placeholder ?? "Chọn mục…"}
          </span>
        ) : null}
        {props.value.map((value) => (
          <SelectedChip
            key={value}
            value={value}
            label={props.selectedLabels?.[value] ?? value}
          />
        ))}
      </div>
      <AddTrigger inputProps={props.inputProps} addLabel={addLabel} />
    </ComboboxChips>
  );
}
