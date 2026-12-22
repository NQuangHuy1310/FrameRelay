"use client";
import { Users } from "lucide-react";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import { Button } from "@/shared/components/ui/button";
import { useGroups } from "../hooks/queries";
import { CreateGroupDialog } from "./create-group-dialog";
import { GroupCard } from "./group-card";

export function GroupsPage() {
  const query = useGroups();
  return (
    <PageLayout
      className="mx-auto w-full max-w-5xl"
      header={
        <PageHeader
          title="Nhóm của bạn"
          description="Quản lý không gian cộng tác, kết nối Annotator và QC trong từng nhóm."
          actions={<CreateGroupDialog />}
        />
      }
    >
      <section className="space-y-4" aria-labelledby="groups-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="groups-title" className="text-base font-semibold">
            Danh sách nhóm
          </h2>
          {query.data ? (
            <span className="rounded-full border bg-card px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
              {query.data.length} nhóm
            </span>
          ) : null}
        </div>
        {query.isPending ? <ContentLoading label="Đang tải nhóm…" /> : null}
        {query.error ? (
          <div role="alert" className="space-y-3 rounded-xl border bg-card p-5">
            <p>{query.error.message}</p>
            <Button
              variant="outline"
              className="min-h-11"
              onClick={() => query.refetch()}
            >
              Thử lại
            </Button>
          </div>
        ) : null}
        {query.data?.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
            <Users aria-hidden="true" className="size-9 text-primary" />
            <h3 className="font-semibold">
              Bắt đầu không gian cộng tác đầu tiên
            </h3>
            <p className="max-w-md text-sm text-muted-foreground">
              Bạn chưa thuộc nhóm nào. Tạo nhóm hoặc nhờ người tạo nhóm thêm
              email tài khoản của bạn.
            </p>
          </div>
        ) : null}
        {query.data?.length ? (
          <ul
            className="grid min-w-0 gap-4 md:grid-cols-2"
            aria-label="Các nhóm của bạn"
          >
            {query.data.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </ul>
        ) : null}
      </section>
    </PageLayout>
  );
}
