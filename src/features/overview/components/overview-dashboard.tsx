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
  Info,
  UsersRound,
  Waypoints,
} from "lucide-react";
import {
  demoGroups,
  summarizeGroups,
  type OverviewGroup,
} from "../overview-data";
import { OverviewCharts } from "./overview-charts";
import "./overview.css";

export function OverviewDashboard() {
  const [groupId, setGroupId] = useState("all");
  const groups =
    groupId === "all"
      ? demoGroups
      : demoGroups.filter((group) => group.id === groupId);
  return (
    <div className="overview-dashboard">
      <div className="overview-notice" role="note">
        <Info size={20} aria-hidden="true" />
        <p>
          <strong>Dữ liệu minh họa</strong> — Số liệu dùng để xem trước giao
          diện, chưa kết nối dữ liệu thực tế.
        </p>
      </div>
      <div className="overview-toolbar">
        <div>
          <h2>Bức tranh chung</h2>
          <p>
            Mỗi Task chứa nhiều Job. Mỗi Job được gán một Annotator và một QC.
          </p>
        </div>
        <GroupFilter value={groupId} onChange={setGroupId} />
      </div>
      <div role="status" className="overview-scope">
        Đang xem: {groupId === "all" ? "Tất cả nhóm" : groups[0]?.name}
      </div>
      <SummaryCards groups={groups} />
      <OverviewCharts groups={groups} />
      <GroupTable groups={groups} />
    </div>
  );
}

const groupOptions = [
  { value: "all", label: "Tất cả nhóm" },
  ...demoGroups.map((group) => ({ value: group.id, label: group.name })),
];

function GroupFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="overview-filter">
      <label htmlFor="overview-group">Phạm vi nhóm</label>
      <Select
        items={groupOptions}
        value={value}
        onValueChange={(next) => onChange(next ?? "all")}
      >
        <SelectTrigger id="overview-group">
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

function SummaryCards({ groups }: { groups: OverviewGroup[] }) {
  const totals = summarizeGroups(groups);
  const cards = [
    {
      title: "Người tham gia",
      value: totals.people,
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
    <section className="overview-metrics" aria-label="Các chỉ số tổng quan">
      {cards.map(({ title, value, icon: Icon, note }) => (
        <article className="overview-metric" key={title}>
          <div className="overview-metricHeading">
            <h3>{title}</h3>
            <Icon size={20} aria-hidden="true" />
          </div>
          <p className="overview-value">{value.toLocaleString("vi-VN")}</p>
          <p className="overview-caption">{note}</p>
        </article>
      ))}
    </section>
  );
}

function GroupTable({ groups }: { groups: OverviewGroup[] }) {
  return (
    <section className="overview-panel" aria-labelledby="group-details-title">
      <div className="overview-panelHeading">
        <h2 id="group-details-title">Chi tiết theo nhóm</h2>
        <p>Đối chiếu số liệu trong phạm vi đang xem.</p>
      </div>
      <div
        className="overview-tableScroll"
        tabIndex={0}
        role="region"
        aria-label="Bảng chi tiết nhóm, cuộn ngang nếu cần"
      >
        <table className="overview-table">
          <caption className="overview-srOnly">
            Số liệu minh họa theo nhóm; lượt gửi được phân thành chờ QC, cần sửa
            và đã QC.
          </caption>
          <thead>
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
