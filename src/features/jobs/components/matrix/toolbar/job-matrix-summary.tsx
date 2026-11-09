import type { JobMatrixModel } from "../../../hooks/use-job-matrix";

export function JobMatrixSummary({ matrix }: { matrix: JobMatrixModel }) {
  const { data, error } = matrix.query;
  if (!data || error) return null;
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      {data.doneCount} ID đã Done chờ gửi · Ngưỡng {data.qcBatchSize} ID.{" "}
      {data.isAnnotator
        ? "Chọn ô có lỗi để báo đã sửa; giữ nguyên mã lỗi, chờ QC xác nhận."
        : data.isQc
          ? "Chỉ ghi lỗi trên ID đã gửi. Chọn ô có ký hiệu ↻ để xác nhận đã sửa."
          : "Bạn chỉ có quyền xem kết quả."}
    </p>
  );
}
