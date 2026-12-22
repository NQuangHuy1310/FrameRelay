"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BriefcaseBusiness,
  ClipboardList,
  FolderPlus,
  UsersRound,
  Waypoints,
} from "lucide-react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/shared/components/ui/empty";
import { summarizeGroups, type OverviewGroup } from "../overview-data";
import type { Overview } from "../schemas";
import { OverviewCharts } from "./overview-charts";
import { OverviewGroupFilter } from "./overview-group-filter";
import { OverviewGroupTable } from "./overview-group-table";
import { OverviewPageShell } from "./overview-page-shell";

export function OverviewDashboard({ data }: { data: Overview }) {
  const [groupId, setGroupId] = useState("all");
  const selectedId = data.groups.some((group) => group.id === groupId)
    ? groupId
    : "all";
  const groups =
    selectedId === "all"
      ? data.groups
      : data.groups.filter((group) => group.id === selectedId);
  const people = selectedId === "all" ? data.people : (groups[0]?.people ?? 0);
  const scopeLabel =
    selectedId === "all" ? "Tất cả nhóm" : (groups[0]?.name ?? "Tất cả nhóm");

  return (
    <OverviewPageShell
      actions={
        data.groups.length > 0 ? (
          <OverviewGroupFilter
            groups={data.groups}
            value={selectedId}
            onChange={setGroupId}
          />
        ) : undefined
      }
    >
      <div className="@container grid min-w-0 gap-6 [--overview-soft:#eaf2ef] [--overview-pending:#476f9c] [--overview-feedback:#a96516] [--overview-reviewed:#28796c] dark:[--overview-soft:var(--muted)] dark:[--overview-pending:#96bce6] dark:[--overview-feedback:#e5b36d] dark:[--overview-reviewed:#79c7b0]">
        <span role="status" className="sr-only">
          Đang xem: {scopeLabel}
        </span>
        <SummaryCards groups={groups} people={people} />
        {groups.length === 0 ? (
          <OverviewEmptyGroups />
        ) : (
          <>
            <OverviewCharts groups={groups} />
            <OverviewGroupTable groups={groups} totalPeople={people} />
          </>
        )}
      </div>
    </OverviewPageShell>
  );
}

function SummaryCards({
  groups,
  people,
}: {
  groups: OverviewGroup[];
  people: number;
}) {
  const totals = summarizeGroups(groups);
  const cards = [
    {
      title: "Người tham gia",
      value: people,
      icon: UsersRound,
      note: "Thành viên trong phạm vi",
    },
    {
      title: "Tổng số job",
      value: totals.jobs,
      icon: BriefcaseBusiness,
      note: "Công việc thuộc nhóm đã chọn",
    },
    {
      title: "Lượt gửi QC",
      value: totals.submissions,
      icon: ClipboardList,
      note: "Gồm gửi mới và gửi lại",
    },
    {
      title: "Tổng số group",
      value: totals.groups,
      icon: Waypoints,
      note: "Nhóm trong phạm vi đang xem",
    },
  ];
  return (
    <section
      className="grid grid-cols-1 gap-4 @min-[480px]:grid-cols-2 @min-[900px]:grid-cols-4"
      aria-label="Các chỉ số tổng quan"
    >
      {cards.map(({ title, value, icon: Icon, note }) => (
        <article
          key={title}
          className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30 @max-[480px]:p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="m-0 pt-1 text-sm font-medium text-muted-foreground">
              {title}
            </h3>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--overview-soft) text-primary">
              <Icon size={18} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-auto mb-0 pt-4 text-[32px] leading-none font-semibold tracking-tight tabular-nums">
            {value.toLocaleString("vi-VN")}
          </p>
          <p className="mt-1.5 mb-0 text-xs text-muted-foreground">{note}</p>
        </article>
      ))}
    </section>
  );
}

function OverviewEmptyGroups() {
  return (
    <Empty className="rounded-xl border border-dashed border-border bg-card px-6 py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-10 rounded-xl bg-muted">
          <FolderPlus aria-hidden="true" className="size-5 text-primary" />
        </EmptyMedia>
        <EmptyTitle className="text-base font-semibold">
          Chưa có nhóm để thống kê
        </EmptyTitle>
        <EmptyDescription>
          Bạn chưa tham gia nhóm nào. Tạo nhóm mới hoặc nhờ người tạo nhóm thêm
          bạn để bắt đầu theo dõi công việc.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link
          href="/groups"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Đi tới trang Nhóm
        </Link>
      </EmptyContent>
    </Empty>
  );
}
