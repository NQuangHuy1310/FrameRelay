import { Search } from "lucide-react";
import { ComboboxChipsInput } from "@/shared/components/ui/combobox";
import type { MultiSelectProps } from "./types";

export function PopupSearch({
  inputProps,
}: Pick<MultiSelectProps, "inputProps">) {
  return (
    <div className="border-b border-border/50 p-2">
      <div className="flex h-10 items-center gap-2 rounded-[6px] bg-muted/50 px-3 ring-1 ring-transparent focus-within:bg-primary/5 focus-within:ring-primary/25">
        <Search
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <ComboboxChipsInput
          {...inputProps}
          id={`${inputProps.id}-search`}
          placeholder="Tìm theo tên hoặc email…"
          className="h-8 w-full min-w-0 border-0 bg-transparent p-0 text-sm shadow-none outline-none focus-visible:ring-0"
        />
      </div>
    </div>
  );
}
