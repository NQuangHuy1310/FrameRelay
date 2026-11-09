import type { MouseEventHandler } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import type { MultiSelectOptionItem } from "./types";

type Props = {
  option: MultiSelectOptionItem;
  onActionMouseDown: MouseEventHandler<HTMLButtonElement>;
};

export function OptionActions({ option, onActionMouseDown }: Props) {
  if (!option.disabledReason) return null;
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span
        title={option.disabledReason}
        className="rounded-[4px] bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground"
      >
        {option.statusLabel ?? option.disabledReason}
      </span>
      {option.action ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                aria-label={option.action.label}
                className="rounded-[4px] text-primary hover:bg-primary/10"
                style={{
                  minHeight: 28,
                  height: 28,
                  width: 28,
                  paddingInline: 0,
                }}
                onMouseDown={onActionMouseDown}
                onClick={option.onActionClick}
              >
                <ArrowLeftRight aria-hidden="true" className="size-3.5" />
              </Button>
            }
          />
          <TooltipContent>{option.action.label}</TooltipContent>
        </Tooltip>
      ) : null}
    </div>
  );
}
