"use client";
import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { Button } from "@/shared/components/ui/button";
import { useWorkQueue } from "../hooks/use-work-queue";
import { type WorkMode } from "../work-queue-schemas";
import { WorkQueueFilters, WorkQueueModes } from "./work-queue-controls";
import { WorkQueueResults } from "./work-queue-results";

export function InboxPage({ userId }: { userId: string }) {
  const params = useSearchParams();
  const [mode, setMode] = useState<WorkMode>("action");
  const [filters, setFilters] = useState({ search: "", group: "", task: "" });
  const deferred = useDeferredValue(filters);
  const jobId = params.get("jobId");
  const query = useWorkQueue(userId, {
    ...deferred,
    mode,
    ...(jobId ? { jobId } : {}),
  });
  return (
    <PageLayout
      header={
        <PageHeader
          title="Công việc của tôi"
          description="Việc cần xử lý theo Job; lịch sử giữ riêng từng lượt gửi."
          actions={
            <Button
              variant="outline"
              className="bg-card"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Tải lại
            </Button>
          }
        />
      }
    >
      {jobId ? (
        <p className="text-sm text-muted-foreground">
          Đang xem phạm vi một Job.{" "}
          <Link href="/inbox" className="text-primary underline">
            Xem mọi công việc
          </Link>
        </p>
      ) : null}
      <WorkQueueFilters filters={filters} onChange={setFilters} />
      <WorkQueueModes
        mode={mode}
        totals={query.data?.pages[0].totals}
        onChange={setMode}
      />
      <WorkQueueResults query={query} userId={userId} />
    </PageLayout>
  );
}
