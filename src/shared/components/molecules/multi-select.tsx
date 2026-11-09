"use client";

import { Combobox, ComboboxContent } from "@/shared/components/ui/combobox";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { useMultiSelect } from "@/shared/hooks/use-multi-select";
import { MultiSelectSelection } from "./multi-select/selection";
import { PopupSearch } from "./multi-select/popup-search";
import { SearchStatus } from "./multi-select/search-status";
import { SelectOptions } from "./multi-select/select-options";
import type { MultiSelectProps } from "./multi-select/types";

export type { MultiSelectProps } from "./multi-select/types";

export function MultiSelect(props: MultiSelectProps) {
  const state = useMultiSelect(props);
  return (
    <TooltipProvider delay={250}>
      <Combobox
        multiple
        autoHighlight
        autoComplete="off"
        open={state.open}
        onOpenChange={state.setOpen}
        items={state.items}
        filter={null}
        value={props.value}
        onValueChange={props.onValueChange}
        inputValue={props.search}
        onInputValueChange={props.onSearchChange}
        disabled={props.disabled}
      >
        <MultiSelectSelection
          anchor={state.anchor}
          value={props.value}
          selectedLabels={props.selectedLabels}
          placeholder={props.placeholder}
          inputProps={props.inputProps}
          addLabel={props.addLabel ?? "Thêm lựa chọn"}
        />
        <ComboboxContent
          anchor={state.anchor}
          initialFocus={true}
          className="rounded-[8px] shadow-lg ring-1 ring-border/60"
        >
          <PopupSearch inputProps={state.inputProps} />
          <SearchStatus message={props.status} onRetry={props.onRetry} />
          <SelectOptions
            options={state.options}
            onActionMouseDown={state.onActionMouseDown}
          />
        </ComboboxContent>
      </Combobox>
    </TooltipProvider>
  );
}
