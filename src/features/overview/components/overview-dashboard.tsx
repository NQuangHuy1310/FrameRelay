"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  BriefcaseBusiness,
  ClipboardList,
  UsersRound,
  Waypoints,
} from "lucide-react";
import { summarizeGroups, type OverviewGroup } from "../overview-data";
import type { Overview } from "../schemas";
import { OverviewCharts } from "./overview-charts";

export function OverviewDashboard({ data }: { data: Overview }) {
  const [groupId, setGroupId] = useState("all");
  const selectedId = data.groups.some((group) => group.id === groupId)
    ? groupId
    : "all";
  const groups =
    selectedId === "all"
      ? data.groups
      : data.groups.filter((group) => group.id === selectedId);
  return (
    <div className="@container grid min-w-0 gap-6 [--overview-soft:#eaf2ef] [--overview-pending:#476f9c] [--overview-feedback:#a96516] [--overview-reviewed:#28796c] dark:[--overview-soft:var(--muted)] dark:[--overview-pending:#96bce6] dark:[--overview-feedback:#e5b36d] dark:[--overview-reviewed:#79c7b0]">
      <div className="flex items-center justify-between gap-6 @max-[500px]:flex-col @max-[500px]:items-stretch @max-[500px]:gap-4">
        <div>
          <h2 className="m-0 text-base font-semibold">Bức tranh chung</h2>
          <p className="mt-1.5 text-[12px] text-muted-foreground">
            Mỗi Task chứa nhiều Job. Mỗi Job được gán một Annotator và một QC.
          </p>
        </div>
        <GroupFilter
          groups={data.groups}
          value={selectedId}
          onChange={setGroupId}
        />
      </div>
      <div role="status" className="-mt-2 text-[12px] text-muted-foreground">
        Đang xem: {selectedId === "all" ? "Tất cả nhóm" : groups[0]?.name}
      </div>
      <SummaryCards
        groups={groups}
        people={selectedId === "all" ? data.people : (groups[0]?.people ?? 0)}
      />
      {groups.length === 0 ? (
        <p role="status">
          Bạn chưa tham gia nhóm nào. Tạo nhóm hoặc nhờ người tạo nhóm thêm bạn
          để bắt đầu.
        </p>
      ) : (
        <OverviewCharts groups={groups} />
      )}
      <GroupTable groups={groups} />
    </div>
  );
}

function GroupFilter({
  groups,
  value,
  onChange,
}: {
  groups: OverviewGroup[];
  value: string;
  onChange: (value: string) => void;
}) {
  const groupOptions = [
    { value: "all", label: "Tất cả nhóm" },
    ...groups.map((group) => ({ value: group.id, label: group.name })),
  ];
  return (
    <div className="grid shrink-0 gap-1.5">
      <label htmlFor="overview-group" className="text-[12px] font-semibold">
        Phạm vi nhóm
      </label>
      <Select
        items={groupOptions}
        value={value}
        onValueChange={(next) => onChange(next ?? "all")}
      >
        <SelectTrigger id="overview-group" className="min-h-11 w-full bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {groupOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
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
      note: "Thành viên trong phạm vi đang xem",
    },
    {
      title: "Tổng số job",
      value: totals.jobs,
      icon: BriefcaseBusiness,
      note: "Công việc thuộc các nhóm đã chọn",
    },
    {
      title: "Lượt gửi QC",
      value: totals.submissions,
      icon: ClipboardList,
      note: "Tất cả lượt gửi QC và gửi lại",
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
      className="grid grid-cols-4 gap-4 @max-[850px]:grid-cols-2 @max-[500px]:gap-3 @max-[260px]:grid-cols-1"
      aria-label="Các chỉ số tổng quan"
    >
      {cards.map(({ title, value, icon: Icon, note }) => (
        <article
          className="min-w-0 rounded-[12px] border border-border bg-card p-5 @max-[500px]:p-4"
          key={title}
        >
          <div className="flex items-center justify-between gap-2 @max-[500px]:items-start">
            <h3 className="m-0 text-[13px] font-normal text-muted-foreground">
              {title}
            </h3>
            <Icon
              size={20}
              aria-hidden="true"
              className="shrink-0 text-primary"
            />
          </div>
          <p className="mt-4 mb-2 text-[36px] leading-tight font-semibold tracking-[-1px] tabular-nums @max-[500px]:text-[30px]">
            {value.toLocaleString("vi-VN")}
          </p>
          <p className="m-0 text-[12px] text-muted-foreground">{note}</p>
        </article>
      ))}
    </section>
  );
}

function GroupTable({ groups }: { groups: OverviewGroup[] }) {
  return (
    <section
      className="min-w-0 rounded-[12px] border border-border bg-card p-6 @max-[500px]:p-4.5"
      aria-labelledby="group-details-title"
    >
      <div className="mb-5">
        <h2 id="group-details-title" className="m-0 text-base font-semibold">
          Chi tiết theo nhóm
        </h2>
        <p className="mt-1.5 text-[12px] text-muted-foreground">
          Đối chiếu số liệu trong phạm vi đang xem.
        </p>
      </div>
      <div
        className="overflow-x-auto rounded-[6px] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring"
        tabIndex={0}
        role="region"
        aria-label="Bảng chi tiết nhóm, cuộn ngang nếu cần"
      >
        <table className="w-full border-collapse text-[12px] tabular-nums [&_th]:border-b [&_th]:border-border [&_th]:px-3 [&_th]:py-3.5 [&_th]:text-right [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th:first-child]:text-left [&_td]:border-b [&_td]:border-border [&_td]:px-3 [&_td]:py-3.5 [&_td]:text-right [&_td]:whitespace-nowrap [&_tbody_tr:last-child>*]:border-b-0">
          <caption className="sr-only">
            Số liệu theo nhóm; lượt gửi được phân thành chờ QC, cần sửa và đã
            QC.
          </caption>
          <thead className="bg-background text-muted-foreground">
            <tr>
              <th scope="col">Nhóm</th>
              <th scope="col">Người</th>
              <th scope="col">Job</th>
              <th scope="col">Lượt gửi QC</th>
              <th scope="col">Chờ QC</th>
              <th scope="col">Cần sửa</th>
              <th scope="col">Đã QC</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group) => (
              <tr key={group.id}>
                <th scope="row">{group.name}</th>
                <td>{group.people}</td>
                <td>{group.jobs}</td>
                <td>{group.pending + group.feedback + group.reviewed}</td>
                <td>{group.pending}</td>
                <td>{group.feedback}</td>
                <td>{group.reviewed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
