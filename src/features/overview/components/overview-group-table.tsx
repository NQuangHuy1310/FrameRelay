"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import {
  submissionStatuses,
  summarizeGroups,
  type OverviewGroup,
} from "../overview-data";

export function OverviewGroupTable({
  groups,
  totalPeople,
}: {
  groups: OverviewGroup[];
  totalPeople: number;
}) {
  const totals = summarizeGroups(groups);
  return (
    <section
      className="min-w-0 rounded-xl border border-border bg-card p-6 @max-[500px]:p-4.5"
      aria-labelledby="group-details-title"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2
            id="group-details-title"
            className="m-0 text-base font-semibold tracking-tight"
          >
            Chi tiết theo nhóm
          </h2>
          <p className="m-0 text-xs text-muted-foreground">
            Đối chiếu nhân sự, số lượng Job và trạng thái lượt gửi QC.
          </p>
        </div>
        <Badge variant="secondary" className="h-6 px-2.5 tabular-nums">
          {groups.length.toLocaleString("vi-VN")} nhóm
        </Badge>
      </div>
      <div
        className="overflow-x-auto rounded-lg border border-border focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
        tabIndex={0}
        role="region"
        aria-label="Bảng chi tiết nhóm, cuộn ngang nếu cần"
      >
        <Table className="text-sm tabular-nums">
          <caption className="sr-only">
            Số liệu theo nhóm; lượt gửi được phân thành chờ QC, cần sửa và đã
            QC.
          </caption>
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead scope="col" className="h-11 min-w-44 px-4 text-left">
                Nhóm
              </TableHead>
              <TableHead scope="col" className="h-11 px-4 text-right">
                Người
              </TableHead>
              <TableHead scope="col" className="h-11 px-4 text-right">
                Job
              </TableHead>
              <TableHead scope="col" className="h-11 px-4 text-right">
                Lượt gửi QC
              </TableHead>
              {submissionStatuses.map((status) => (
                <TableHead
                  key={status.key}
                  scope="col"
                  className="h-11 px-4 text-right"
                >
                  <span className="inline-flex items-center justify-end gap-1.5">
                    <span
                      aria-hidden="true"
                      className={cn("size-2 rounded-full", status.dotClass)}
                    />
                    {status.label}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.map((group) => (
              <GroupTableRow key={group.id} group={group} />
            ))}
          </TableBody>
          {groups.length > 1 ? (
            <GroupTableFooter totals={totals} totalPeople={totalPeople} />
          ) : null}
        </Table>
      </div>
    </section>
  );
}

function GroupTableRow({ group }: { group: OverviewGroup }) {
  const submissions = group.pending + group.feedback + group.reviewed;
  return (
    <TableRow className="group/row">
      <th
        scope="row"
        className="px-4 py-3 text-left font-medium whitespace-nowrap text-foreground"
      >
        <Link
          href={`/groups/${group.id}`}
          className="inline-flex items-center gap-1 rounded-sm transition-colors hover:text-primary hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {group.name}
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/row:opacity-100"
          />
        </Link>
      </th>
      <TableCell className="px-4 py-3 text-right">
        {group.people.toLocaleString("vi-VN")}
      </TableCell>
      <TableCell className="px-4 py-3 text-right font-medium">
        {group.jobs.toLocaleString("vi-VN")}
      </TableCell>
      <TableCell className="px-4 py-3 text-right font-medium">
        {submissions.toLocaleString("vi-VN")}
      </TableCell>
      {submissionStatuses.map((status) => {
        const value = group[status.key];
        return (
          <TableCell
            key={status.key}
            className={cn(
              "px-4 py-3 text-right",
              value > 0
                ? cn("font-medium", status.valueClass)
                : "text-muted-foreground/60",
            )}
          >
            {value.toLocaleString("vi-VN")}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

function GroupTableFooter({
  totals,
  totalPeople,
}: {
  totals: ReturnType<typeof summarizeGroups>;
  totalPeople: number;
}) {
  return (
    <TableFooter>
      <TableRow className="hover:bg-transparent">
        <TableCell className="px-4 py-3 text-left font-semibold">
          Tổng cộng
        </TableCell>
        <TableCell className="px-4 py-3 text-right font-semibold">
          {totalPeople.toLocaleString("vi-VN")}
        </TableCell>
        <TableCell className="px-4 py-3 text-right font-semibold">
          {totals.jobs.toLocaleString("vi-VN")}
        </TableCell>
        <TableCell className="px-4 py-3 text-right font-semibold">
          {totals.submissions.toLocaleString("vi-VN")}
        </TableCell>
        <TableCell className="px-4 py-3 text-right font-semibold">
          {totals.pending.toLocaleString("vi-VN")}
        </TableCell>
        <TableCell className="px-4 py-3 text-right font-semibold">
          {totals.feedback.toLocaleString("vi-VN")}
        </TableCell>
        <TableCell className="px-4 py-3 text-right font-semibold">
          {totals.reviewed.toLocaleString("vi-VN")}
        </TableCell>
      </TableRow>
    </TableFooter>
  );
}
