import type { OverviewGroup } from "./schemas";
export type { OverviewGroup } from "./schemas";

export const submissionStatuses = [
  {
    key: "pending",
    label: "Chờ QC",
    color: "var(--overview-pending)",
    dotClass: "bg-(--overview-pending)",
    valueClass: "text-(--overview-pending)",
  },
  {
    key: "feedback",
    label: "Cần sửa",
    color: "var(--overview-feedback)",
    dotClass: "bg-(--overview-feedback)",
    valueClass: "text-(--overview-feedback)",
  },
  {
    key: "reviewed",
    label: "Đã QC",
    color: "var(--overview-reviewed)",
    dotClass: "bg-(--overview-reviewed)",
    valueClass: "text-(--overview-reviewed)",
  },
] as const;

export function summarizeGroups(groups: OverviewGroup[]) {
  return groups.reduce(
    (total, group) => ({
      groups: total.groups + 1,
      jobs: total.jobs + group.jobs,
      pending: total.pending + group.pending,
      feedback: total.feedback + group.feedback,
      reviewed: total.reviewed + group.reviewed,
      submissions:
        total.submissions + group.pending + group.feedback + group.reviewed,
    }),
    {
      groups: 0,
      jobs: 0,
      pending: 0,
      feedback: 0,
      reviewed: 0,
      submissions: 0,
    },
  );
}

export function getSubmissionDistribution(groups: OverviewGroup[]) {
  return submissionStatuses.map((status) => ({
    ...status,
    count: groups.reduce((total, group) => total + group[status.key], 0),
  }));
}

export function formatPercent(part: number, total: number) {
  if (!total) return "0%";
  return `${((part / total) * 100).toLocaleString("vi-VN", {
    maximumFractionDigits: 1,
  })}%`;
}
