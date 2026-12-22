"use client";

import type { UseMutationResult } from "@tanstack/react-query";
import type { JobCellMutation } from "@/features/qc-matrix/job-review-schemas";
import { getJobActionFeedback } from "../job-action-feedback";
import type { WorkflowTrack } from "../workflow-schemas";
import type { JobWorkflowAction } from "./workflow-mutations";

type Result<T> = UseMutationResult<{ ok: boolean }, Error, T>;

export function useJobMatrixFeedback(
  workflow: Result<JobWorkflowAction>,
  cell: Result<JobCellMutation>,
  tracks: WorkflowTrack[],
) {
  const fromWorkflow = workflow.submittedAt >= cell.submittedAt;
  const latest = fromWorkflow ? workflow : cell;
  const variables = workflow.variables;
  const track = tracks.find(
    (item) =>
      item.id ===
      (fromWorkflow && variables?.type === "complete"
        ? variables.trackId
        : cell.variables?.trackId),
  );
  const label = fromWorkflow
    ? variables?.type === "complete"
      ? `${variables.ranges ? "cập nhật tiến độ" : "hoàn thành"} ID ${track?.trackKey ?? "đã chọn"}`
      : "gửi phần đã hoàn thành"
    : cell.variables?.action === "fix"
      ? `báo đã sửa frame ${cell.variables.frame}`
      : cell.variables?.action === "verify"
        ? `xác nhận sửa frame ${cell.variables.frame}`
        : `lưu kết quả QC frame ${cell.variables?.frame ?? "đã chọn"}`;
  const rollback = fromWorkflow
    ? variables?.type === "complete"
      ? variables.ranges
        ? "Tiến độ đã lưu trước đó được giữ nguyên."
        : "ID vừa chọn vẫn chưa Done."
      : "Phần đã hoàn thành vẫn đang chờ gửi."
    : "Kết quả trước đó được giữ nguyên.";
  return {
    feedback: latest.error
      ? getJobActionFeedback(latest.error, label, rollback)
      : null,
    saved: latest.isSuccess,
    dismiss: () => {
      workflow.reset();
      cell.reset();
    },
  };
}
