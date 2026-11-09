import type { LucideIcon } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

type Props = {
  label: string;
  icon: LucideIcon;
  disabled: boolean;
  onClick: () => void;
};

export function JobMatrixNavigationButton({
  label,
  icon: Icon,
  disabled,
  onClick,
}: Props) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="job-matrix-nav-button"
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
          />
        }
      >
        <Icon aria-hidden="true" size={16} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
