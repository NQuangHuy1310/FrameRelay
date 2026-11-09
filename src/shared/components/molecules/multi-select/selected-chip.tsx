import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { X } from "lucide-react";
import { ComboboxChip } from "@/shared/components/ui/combobox";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

export function SelectedChip({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  return (
    <ComboboxChip
      showRemove={false}
      className="h-6 max-w-48 shrink-0 gap-1 rounded-[4px] border bg-secondary py-0 pl-2 pr-0.5"
    >
      <Tooltip>
        <TooltipTrigger
          render={<span tabIndex={0} className="min-w-0 truncate text-xs" />}
        >
          {label}
        </TooltipTrigger>
        <TooltipContent>
          <span>
            {label}
            <br />
            {value}
          </span>
        </TooltipContent>
      </Tooltip>
      <ComboboxPrimitive.ChipRemove
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="[&_svg]:size-3"
            style={{ minHeight: 20, height: 20, width: 20, paddingInline: 0 }}
          />
        }
        aria-label={`Bỏ ${label} (${value})`}
      >
        <X aria-hidden="true" />
      </ComboboxPrimitive.ChipRemove>
    </ComboboxChip>
  );
}
