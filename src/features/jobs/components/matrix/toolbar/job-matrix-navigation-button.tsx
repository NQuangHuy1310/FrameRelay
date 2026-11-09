import { LoaderCircle, type LucideIcon } from "lucide-react";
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
  busy?: boolean;
  onClick: () => void;
};

export function JobMatrixNavigationButton({
  label,
  icon: Icon,
  disabled,
  busy = false,
  onClick,
}: Props) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            data-icon-only
            className="job-matrix-nav-button"
            aria-label={label}
            aria-busy={busy}
            disabled={disabled}
            onClick={onClick}
          />
        }
      >
        {busy ? (
          <LoaderCircle
            aria-hidden="true"
            size={16}
            className="motion-safe:animate-spin"
          />
        ) : (
          <Icon aria-hidden="true" size={16} />
        )}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
