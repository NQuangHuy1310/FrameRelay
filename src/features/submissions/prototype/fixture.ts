export type QueueMode = "action" | "qc" | "fix" | "sent";
export type PreviewCell = {
  frame: number;
  label: string;
  codes: string;
  work: "qc" | "fix" | null;
};
export type PreviewJob = {
  id: string;
  name: string;
  group: string;
  task: string;
  annotator: string;
  qc: string;
  firstReview: number;
  fixed: number;
  open: number;
  wait: string;
  order: number;
  submissions: { number: number; scope: string; status: string }[];
};

export const VIEWERS = [
  ["Linh", "Linh · QC nhóm Lidar, Annotator nhóm Camera"],
  ["Minh", "Minh · Annotator nhóm Lidar"],
  ["Owner", "Owner · quản lý, không thuộc cặp"],
] as const;

// Counts are illustrative, not a server aggregation or permission check.
export const JOBS: PreviewJob[] = [
  {
    id: "lidar-01",
    name: "Đường ven sông · đoạn 01",
    group: "Lidar",
    task: "Ca sáng",
    annotator: "Minh",
    qc: "Linh",
    firstReview: 4,
    fixed: 1,
    open: 1,
    wait: "Gửi lúc 08:00 · 10/11/2026",
    order: 1,
    submissions: [
      { number: 1, scope: "ID 1 · frame 0–3", status: "Chờ QC" },
      { number: 2, scope: "ID 1 · frame 4–5", status: "Chờ QC" },
      { number: 3, scope: "ID 1 · frame 6–7", status: "Chờ QC" },
    ],
  },
  {
    id: "camera-02",
    name: "Ngã tư trung tâm · đoạn 02",
    group: "Camera",
    task: "Ca chiều",
    annotator: "Linh",
    qc: "Thảo",
    firstReview: 0,
    fixed: 1,
    open: 2,
    wait: "Gửi lúc 09:00 · 10/11/2026",
    order: 2,
    submissions: [{ number: 1, scope: "ID 2 · frame 10–14", status: "Chờ QC" }],
  },
  {
    id: "lidar-03",
    name: "Cầu phía Bắc · đã hết việc",
    group: "Lidar",
    task: "Ca sáng",
    annotator: "Minh",
    qc: "Linh",
    firstReview: 0,
    fixed: 0,
    open: 0,
    wait: "Gửi lúc 09:30 · 10/11/2026",
    order: 3,
    submissions: [{ number: 1, scope: "ID 3 · frame 20–21", status: "Chờ QC" }],
  },
];

export const CELLS: Record<string, PreviewCell[]> = {
  "lidar-01": [
    { frame: 0, label: "Chưa có bản ghi QC", codes: "—", work: "qc" },
    { frame: 1, label: "Review pending", codes: "—", work: "qc" },
    { frame: 2, label: "Lỗi open · cần sửa", codes: "P, T", work: "fix" },
    { frame: 3, label: "Đã sửa fixed · chờ xác nhận", codes: "P", work: "qc" },
    { frame: 4, label: "Đã xác nhận verified", codes: "T", work: null },
    { frame: 5, label: "Đã QC · không lỗi", codes: "—", work: null },
    { frame: 6, label: "Chưa có bản ghi QC", codes: "—", work: "qc" },
    { frame: 7, label: "Chưa có bản ghi QC", codes: "—", work: "qc" },
    { frame: 8, label: "Có tồn tại · chưa gửi", codes: "—", work: null },
    { frame: 9, label: "Không tồn tại", codes: "—", work: null },
  ],
  "camera-02": [
    { frame: 10, label: "Lỗi open · cần sửa", codes: "M", work: "fix" },
    { frame: 11, label: "Lỗi open · cần sửa", codes: "P", work: "fix" },
    { frame: 12, label: "Đã sửa fixed · chờ xác nhận", codes: "T", work: "qc" },
    { frame: 13, label: "Đã xác nhận verified", codes: "T", work: null },
    { frame: 14, label: "Đã QC · không lỗi", codes: "—", work: null },
  ],
  "lidar-03": [
    { frame: 20, label: "Đã xác nhận verified", codes: "P", work: null },
    { frame: 21, label: "Đã QC · không lỗi", codes: "—", work: null },
  ],
};

export function matchesMode(job: PreviewJob, viewer: string, mode: QueueMode) {
  if (mode === "sent") return job.annotator === viewer;
  const qc = job.qc === viewer && job.firstReview + job.fixed > 0;
  const fix = job.annotator === viewer && job.open > 0;
  return mode === "qc" ? qc : mode === "fix" ? fix : qc || fix;
}
