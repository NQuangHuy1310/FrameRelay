import { Button } from "@/shared/components/ui/button";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import type { useWorkQueue } from "../hooks/use-work-queue";
import { WorkJobCard } from "./work-job-card";

type Query = ReturnType<typeof useWorkQueue>;
export function WorkQueueResults({
  query,
  userId,
}: {
  query: Query;
  userId: string;
}) {
  const jobs = [
    ...new Map(
      query.data?.pages
        .flatMap((page) => page.items)
        .map((job) => [job.id, job]),
    ).values(),
  ];
  return (
    <>
      {query.isPending ? <ContentLoading label="Đang tải công việc…" /> : null}
      {query.error ? (
        <p role="alert">
          Không tải được công việc. Dữ liệu đã tải vẫn được giữ.{" "}
          <Button
            variant="outline"
            onClick={() =>
              void (query.isFetchNextPageError
                ? query.fetchNextPage()
                : query.refetch())
            }
          >
            Thử lại
          </Button>
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">
        Ưu tiên lượt gửi lâu nhất · cập nhật khi tải lại, trở về trang và mỗi 30
        giây khi trang đang hiển thị.
      </p>
      <div className="space-y-4">
        {jobs.map((job) => (
          <WorkJobCard key={job.id} job={job} userId={userId} />
        ))}
      </div>
      {!query.isPending && !query.error && jobs.length === 0 ? (
        <p className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
          Không có Job phù hợp. Owner không thuộc cặp xem toàn bộ qua Nhóm/Tổng
          quan.
        </p>
      ) : null}
      {query.hasNextPage ? (
        <Button
          className="min-h-11"
          variant="outline"
          disabled={query.isFetching}
          onClick={() => void query.fetchNextPage()}
        >
          Tải thêm Job
        </Button>
      ) : null}
    </>
  );
}
