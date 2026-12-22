import { ChevronDown } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/progress";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";

type Props = { completed: number; total: number };

export function JobAnnotationProgress({ completed, total }: Props) {
  const percent = total ? Math.floor((completed / total) * 100) : 0;
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            aria-label="Xem chi tiết tiến độ annotation"
            className="h-9 max-w-full gap-2 rounded-md px-2 text-left text-[13px] font-normal text-foreground hover:bg-muted data-popup-open:bg-muted pointer-coarse:h-11"
          />
        }
      >
        <span>Tiến độ</span>
        <span aria-hidden="true" className="text-muted-foreground">
          ·
        </span>
        <span
          role="status"
          aria-atomic="true"
          className="text-[13px] tabular-nums"
        >
          <span className="sr-only">Hoàn thành annotation: </span>
          {completed} / {total} ID
        </span>
        <span aria-hidden="true" className="text-muted-foreground">
          ·
        </span>
        <strong className="text-sm font-semibold tabular-nums">
          {percent}%
        </strong>
        <ChevronDown aria-hidden="true" className="size-3.5 text-foreground" />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-80 max-w-[calc(100vw-1.5rem)] gap-4 rounded-xl p-4"
      >
        <ProgressDetails
          completed={completed}
          total={total}
          percent={percent}
        />
      </PopoverContent>
    </Popover>
  );
}

function ProgressDetails({
  completed,
  total,
  percent,
}: Props & { percent: number }) {
  const remaining = Math.max(total - completed, 0);
  const remainingPercent = total ? 100 - percent : 0;
  return (
    <>
      <PopoverHeader>
        <PopoverTitle>Tiến độ annotation</PopoverTitle>
        <PopoverDescription>
          {!total
            ? "Job chưa có ID."
            : completed === total
              ? "Bạn đã hoàn thành toàn bộ ID."
              : completed
                ? "Bạn đang thực hiện Job này."
                : "Bạn chưa hoàn thành ID nào."}
        </PopoverDescription>
      </PopoverHeader>
      <dl className="grid grid-cols-2 divide-x divide-border">
        <div className="space-y-1 pr-4">
          <dt className="text-sm text-muted-foreground">Đã hoàn thành</dt>
          <dd className="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
            {percent}
            <span className="ml-0.5 text-base font-normal text-muted-foreground">
              %
            </span>
          </dd>
          <dd className="text-sm text-muted-foreground tabular-nums">
            {completed} ID
          </dd>
        </div>
        <div className="space-y-1 pl-4">
          <dt className="text-sm text-muted-foreground">Còn lại</dt>
          <dd className="text-3xl leading-tight font-semibold tracking-tight tabular-nums">
            {remainingPercent}
            <span className="ml-0.5 text-base font-normal text-muted-foreground">
              %
            </span>
          </dd>
          <dd className="text-sm text-muted-foreground tabular-nums">
            {remaining} ID
          </dd>
        </div>
      </dl>
      <Progress
        value={completed}
        max={Math.max(total, 1)}
        aria-label="Tiến độ hoàn thành annotation"
        aria-valuetext={`${completed} trên ${total} ID hoàn thành, còn ${remainingPercent}%`}
        className="gap-0 [&_[data-slot=progress-track]]:h-2 [&_[data-slot=progress-track]]:bg-foreground/10 [&_[data-slot=progress-indicator]]:rounded-full [&_[data-slot=progress-indicator]]:bg-foreground motion-reduce:[&_[data-slot=progress-indicator]]:transition-none"
      />
      <p className="border-t pt-3 text-[13px] leading-relaxed text-muted-foreground">
        Tổng {total} ID trong Job. Một ID được tính hoàn thành khi đã làm đủ các
        frame thuộc phạm vi của ID đó, kể cả phần đã gửi QC.
      </p>
    </>
  );
}
