"use client";

import { useState, type MouseEventHandler } from "react";
import { useComboboxAnchor } from "@/shared/components/ui/combobox";
import type {
  MultiSelectOptionItem,
  MultiSelectProps,
} from "@/shared/components/molecules/multi-select/types";

export function useMultiSelect({
  options,
  value,
  maxSelected = Infinity,
  inputProps,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const anchor = useComboboxAnchor();
  const onActionMouseDown: MouseEventHandler<HTMLButtonElement> = (event) =>
    event.preventDefault();
  const onKeyDown: NonNullable<MultiSelectProps["inputProps"]["onKeyDown"]> = (
    event,
  ) => {
    inputProps.onKeyDown?.(event);
    if (event.key === "Enter" && !options.length) event.preventDefault();
    if (event.key === "Escape") {
      event.stopPropagation();
      setOpen(false);
    }
  };
  return {
    open,
    setOpen,
    anchor,
    items: options.map((option) => option.value),
    options: getOptionItems(options, value, maxSelected),
    inputProps: { ...inputProps, onKeyDown },
    onActionMouseDown,
  };
}

function getOptionItems(
  options: MultiSelectProps["options"],
  value: string[],
  maxSelected: number,
): MultiSelectOptionItem[] {
  const selected = new Set(value);
  const limitReached = value.length >= maxSelected;
  return options.map((option) => ({
    ...option,
    disabled:
      !!option.disabledReason || (limitReached && !selected.has(option.value)),
    initials: option.label
      .trim()
      .split(/\s+/)
      .slice(-2)
      .map((word) => word[0])
      .join("")
      .toUpperCase(),
    onActionClick: (event) => {
      event.stopPropagation();
      option.action?.onClick();
    },
  }));
}
