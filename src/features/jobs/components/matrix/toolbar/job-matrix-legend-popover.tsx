import { Info } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { JobMatrixLegend } from "./job-matrix-legend";

export function JobMatrixLegendPopover({
  catalog,
}: {
  catalog: { code: string; label: string }[];
}) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            className="job-matrix-legend-button"
            aria-label="Mã lỗi và chú giải"
          />
        }
      >
        <Info aria-hidden="true" size={16} />
        Chú giải
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="job-matrix-legend-popover"
        aria-label="Mã lỗi và chú giải"
      >
        <div className="job-matrix-legend-header">
          <div className="job-matrix-legend-heading">
            <PopoverTitle>Mã lỗi và chú giải</PopoverTitle>
            <span className="job-matrix-code-count">{catalog.length} mã</span>
          </div>
          <PopoverDescription>
            Tra cứu ký hiệu lỗi và trạng thái trong bảng.
          </PopoverDescription>
        </div>
        <JobMatrixLegend catalog={catalog} />
      </PopoverContent>
    </Popover>
  );
}
