import type { OverviewGroup } from "./schemas";
export type { OverviewGroup } from "./schemas";

export const submissionStatuses = [
  { key: "pending", label: "Chờ QC", color: "var(--overview-pending)" },
  { key: "feedback", label: "Cần sửa", color: "var(--overview-feedback)" },
  { key: "reviewed", label: "Đã QC", color: "var(--overview-reviewed)" },
] as const;

export function summarizeGroups(groups: OverviewGroup[]) {
  return groups.reduce(
    (total, group) => ({
      groups: total.groups + 1,
      jobs: total.jobs + group.jobs,
      submissions:
        total.submissions + group.pending + group.feedback + group.reviewed,
    }),
    { groups: 0, jobs: 0, submissions: 0 },
  );
}

export function getSubmissionDistribution(groups: OverviewGroup[]) {
  return submissionStatuses.map((status) => ({
    ...status,
    count: groups.reduce((total, group) => total + group[status.key], 0),
  }));
}
