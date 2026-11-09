import { z } from "zod";
import { HttpError } from "@/shared/lib/http-client";

const overlapSchema = z
  .object({
    submissionId: z.uuid(),
    trackId: z.uuid(),
    trackKey: z.string().min(1).max(80),
    startFrame: z.number().int().min(0).max(2147483647),
    endFrame: z.number().int().min(0).max(2147483647),
  })
  .refine((value) => value.endFrame >= value.startFrame);

export function getJobActionFeedback(
  error: Error,
  actionLabel: string,
  rollback: string,
) {
  const overlap =
    error instanceof HttpError &&
    error.status === 409 &&
    error.code === "PENDING_OVERLAP"
      ? overlapSchema.safeParse(error.details)
      : null;
  if (overlap?.success) {
    const { trackKey, startFrame, endFrame, submissionId } = overlap.data;
    return {
      title: `Chưa thể ${actionLabel}`,
      message: `ID ${trackKey} · Frame ${startFrame}–${endFrame} đang chờ QC.`,
      hint: rollback,
      href: `/submissions/${submissionId}`,
    };
  }
  const status = error instanceof HttpError ? error.status : undefined;
  if (status === undefined || status >= 500)
    return {
      title: "Chưa xác nhận được kết quả lưu",
      message:
        error instanceof HttpError
          ? error.message
          : "Không thể kết nối hoặc xử lý dữ liệu từ máy chủ.",
      hint: "Tải lại bảng để kiểm tra kết quả trước khi thực hiện lại thao tác.",
      href: undefined,
    };
  return {
    title: `Chưa thể ${actionLabel}`,
    message:
      error instanceof HttpError
        ? error.message
        : "Không thể kết nối hoặc xử lý dữ liệu từ máy chủ.",
    hint:
      status === 409
        ? `${rollback} Tải lại bảng để xem dữ liệu mới nhất.`
        : status === 401
          ? `${rollback} Phiên đăng nhập có thể đã hết hạn. Hãy đăng nhập lại.`
          : status === 403
            ? `${rollback} Kiểm tra vai trò và phân công của bạn trong Job.`
            : `${rollback} Tải lại dữ liệu và thử lại thao tác.`,
    href: undefined,
  };
}
