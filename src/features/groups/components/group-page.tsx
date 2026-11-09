"use client";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { PageLoading } from "@/shared/components/templates/page-loading";
import { Button } from "@/shared/components/ui/button";
import { useGroup } from "../hooks/queries";
import { GroupMembersDialog } from "./group-members-dialog";

export function GroupPage({
  groupId,
  children,
}: {
  groupId: string;
  children?: React.ReactNode;
}) {
  const query = useGroup(groupId);
  if (query.isPending) return <PageLoading label="Đang tải nhóm…" />;
  if (query.error)
    return (
      <section
        className="min-w-0 rounded-xl border bg-card p-5 wrap-anywhere min-[761px]:p-7"
        role="alert"
      >
        <p>{query.error.message}</p>
        <Button variant="outline" onClick={() => query.refetch()}>
          Thử lại
        </Button>
      </section>
    );
  const group = query.data;

  return (
    <PageLayout
      header={
        <PageHeader
          title={group.name}
          description={
            group.isOwner
              ? "Quản lý Task, tạo Job và phân công Annotator, QC."
              : "Các Task và Job được phân công cho bạn."
          }
          actions={<GroupMembersDialog group={group} />}
        />
      }
    >
      {children}
    </PageLayout>
  );
}
