import type { ActivityAction } from "./schemas";

export const activityActions = {
  "track.note.updated": { label: "Cập nhật ghi chú ID", tone: "update" },
  "track.completed": { label: "Cập nhật tiến độ ID", tone: "update" },
  "track.presence.updated": { label: "Đổi phạm vi xuất hiện", tone: "update" },
  "track.created": { label: "Thêm ID", tone: "create" },
  "job.batch.updated": { label: "Đổi ngưỡng gửi QC", tone: "update" },
  "submission.sent": { label: "Gửi QC", tone: "send" },
  "qc.cell.updated": { label: "Cập nhật kết quả QC", tone: "update" },
  "correction.reported": { label: "Báo đã sửa", tone: "correction" },
  "qc.correction.verified": { label: "Xác nhận đã sửa", tone: "verify" },
  "feedback.sent": { label: "Gửi phản hồi", tone: "send" },
  "submission.resubmitted": { label: "Gửi kiểm tra lại", tone: "send" },
} as const satisfies Record<ActivityAction, { label: string; tone: string }>;

export const activityBadgeClasses = {
  update: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  create: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
  send: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  correction:
    "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  verify: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
};
