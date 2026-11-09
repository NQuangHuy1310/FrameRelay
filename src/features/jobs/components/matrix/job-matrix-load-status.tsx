import { Button } from "@/shared/components/ui/button";
import type { JobMatrixModel } from "../../hooks/use-job-matrix";

export function JobMatrixLoadStatus({ matrix }: { matrix: JobMatrixModel }) {
  if (matrix.loadMoreError)
    return (
      <div
        role="alert"
        className="flex items-center justify-between gap-3 border-t px-4 py-2 text-sm"
      >
        <span>
          Không tải được các ID tiếp theo. Dữ liệu đã tải được giữ lại.
        </span>
        <Button
          variant="outline"
          disabled={matrix.query.isFetching}
          onClick={matrix.retryLoadMore}
        >
          Thử tải thêm
        </Button>
      </div>
    );
  if (!matrix.query.data || matrix.query.error || !matrix.query.hasNextPage)
    return null;
  return (
    <p role="status" className="text-xs text-muted-foreground">
      {matrix.query.isFetchingNextPage
        ? "Đang tải thêm ID…"
        : "Cuộn xuống để tải thêm ID."}
    </p>
  );
}
