"use client";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { PageLoading } from "@/shared/components/templates/page-loading";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { useGroup } from "../hooks/queries";
import { AddMemberForm } from "./add-member-form";
import { MemberRow } from "./member-row";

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
      <section className="min-w-0 rounded-xl border bg-card p-5 wrap-anywhere min-[761px]:p-7" role="alert">
        <p>{query.error.message}</p>
        <Button variant="outline" onClick={() => query.refetch()}>
          Thử lại
        </Button>
        <p>
          <Link href="/groups">Trở về danh sách nhóm</Link>
        </p>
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
              ? "Bạn quản lý thành viên và phân công công việc của nhóm."
              : "Bạn là thành viên của nhóm."
          }
          navigation={
            <Link className="inline-flex min-h-11 items-center text-primary underline wrap-anywhere" href="/groups">
              ← Chuyển nhóm
            </Link>
          }
        />
      }
    >
      {children}
      <div className="grid items-start gap-4 min-[761px]:gap-6 min-[1051px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-xl border bg-card p-5 wrap-anywhere min-[761px]:p-7">
          <h2 className="text-xl font-semibold">Thành viên</h2>
          <ul className="mt-4 list-none p-0 [&>li]:border-b [&>li]:py-4">
            {group.members.map((member) => (
              <MemberRow key={member.id} group={group} member={member} />
            ))}
          </ul>
        </section>
        {group.isOwner ? <AddMemberForm groupId={groupId} /> : null}
      </div>
    </PageLayout>
  );
}
