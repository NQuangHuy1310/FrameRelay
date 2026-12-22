import type { JobMatrixModel } from "../../../hooks/use-job-matrix";

export function JobMatrixSummary({ matrix }: { matrix: JobMatrixModel }) {
  const { data, error } = matrix.query;
  if (!data || error) return null;
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      Batch gửi QC: {data.qcBatchSize} ID ·{" "}
      <span className="max-[760px]:hidden">
        {data.batchReadyCount} ID đủ để tự gửi ·{" "}
      </span>
      {data.doneCount} ID có frame hoàn thành chờ gửi.{" "}
      {data.isAnnotator
        ? "Chọn ô để cập nhật tiến độ; checkbox hoàn thành toàn bộ ID."
        : data.isQc
          ? "Chỉ ghi lỗi trên ID đã gửi. Chọn ô có ký hiệu ↻ để xác nhận đã sửa."
          : "Bạn chỉ có quyền xem kết quả."}
    </p>
  );
}
