export const JOB_MATRIX_FRAME_WINDOW = 200;

export const cellStates = [
  {
    className: "matrix-annotation-draft",
    symbol: "·",
    label: "Chưa làm Annotation",
  },
  {
    className: "matrix-annotation-done",
    symbol: "✓",
    label: "Hoàn thành Annotation, chờ gửi QC",
  },
  { className: "is-present", symbol: "○", label: "Có mặt, chưa QC" },
  { className: "is-clear", symbol: "✓", label: "Đã QC, không lỗi" },
  { className: "is-single", symbol: "1", label: "Một loại lỗi" },
  { className: "is-multiple", symbol: "2+", label: "Từ hai loại lỗi" },
  { className: "is-fixed", symbol: "↻", label: "Đã sửa, chờ QC" },
  { className: "is-verified", symbol: "✓", label: "QC đã xác nhận sửa" },
  { className: "", symbol: "—", label: "Track không có ở frame này" },
];
