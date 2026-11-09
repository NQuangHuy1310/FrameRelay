import type { ComponentProps, MouseEventHandler } from "react";
import type { ComboboxChipsInput } from "@/shared/components/ui/combobox";

export type MultiSelectOption = {
  value: string;
  label: string;
  description?: string;
  disabledReason?: string;
  statusLabel?: string;
  action?: { label: string; onClick: () => void };
};
export type MultiSelectProps = {
  options: MultiSelectOption[];
  selectedLabels?: Record<string, string>;
  value: string[];
  onValueChange: (values: string[]) => void;
  search: string;
  onSearchChange: (search: string) => void;
  inputProps: ComponentProps<typeof ComboboxChipsInput>;
  disabled?: boolean;
  maxSelected?: number;
  status?: string;
  addLabel?: string;
  placeholder?: string;
  onRetry?: () => void;
};

export type MultiSelectOptionItem = MultiSelectOption & {
  disabled: boolean;
  initials: string;
  onActionClick: MouseEventHandler<HTMLButtonElement>;
};
