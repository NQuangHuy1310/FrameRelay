import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { Plus } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import type { MultiSelectProps } from "./types";

type Props = Pick<MultiSelectProps, "inputProps"> & { addLabel: string };

export function AddTrigger({ inputProps, addLabel }: Props) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <ComboboxPrimitive.Trigger
            id={inputProps.id}
            aria-label={addLabel}
            aria-invalid={inputProps["aria-invalid"]}
            aria-describedby={inputProps["aria-describedby"]}
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-[4px] border bg-primary/5 text-primary"
                style={{
                  minHeight: 28,
                  height: 28,
                  width: 28,
                  paddingInline: 0,
                }}
              />
            }
          >
            <Plus aria-hidden="true" className="size-4" />
          </ComboboxPrimitive.Trigger>
        }
      />
      <TooltipContent>{addLabel}</TooltipContent>
    </Tooltip>
  );
}
