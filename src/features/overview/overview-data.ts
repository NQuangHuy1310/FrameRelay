export const submissionStatuses = [
  { key: "pending", label: "Chờ QC", color: "var(--overview-pending)" },
  { key: "feedback", label: "Cần sửa", color: "var(--overview-feedback)" },
  { key: "reviewed", label: "Đã QC", color: "var(--overview-reviewed)" },
] as const;

export type OverviewGroup = {
  id: string;
  name: string;
  people: number;
  jobs: number;
  pending: number;
  feedback: number;
  reviewed: number;
};

// Demo groups have distinct members; production totals must deduplicate user IDs.
export const demoGroups: OverviewGroup[] = [
  {
    id: "north",
    name: "Nhóm Miền Bắc",
    people: 8,
    jobs: 12,
    pending: 18,
    feedback: 6,
    reviewed: 36,
  },
  {
    id: "south",
    name: "Nhóm Miền Nam",
    people: 6,
    jobs: 9,
    pending: 12,
    feedback: 8,
    reviewed: 25,
  },
  {
    id: "central",
    name: "Nhóm Miền Trung",
    people: 5,
    jobs: 7,
    pending: 9,
    feedback: 4,
    reviewed: 22,
  },
  {
    id: "quality",
    name: "Nhóm Kiểm định",
    people: 5,
    jobs: 4,
    pending: 5,
    feedback: 2,
    reviewed: 13,
  },
];

export function summarizeGroups(groups: OverviewGroup[]) {
  return groups.reduce(
    (total, group) => ({
      groups: total.groups + 1,
      people: total.people + group.people,
      jobs: total.jobs + group.jobs,
      submissions:
        total.submissions + group.pending + group.feedback + group.reviewed,
    }),
    { groups: 0, people: 0, jobs: 0, submissions: 0 },
  );
}

export function getSubmissionDistribution(groups: OverviewGroup[]) {
  return submissionStatuses.map((status) => ({
    ...status,
    count: groups.reduce((total, group) => total + group[status.key], 0),
  }));
}
