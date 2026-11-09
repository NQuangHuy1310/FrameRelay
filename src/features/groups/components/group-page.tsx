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
      <section className="form-panel" role="alert">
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
            <Link className="record-link" href="/groups">
              ← Chuyển nhóm
            </Link>
          }
        />
      }
    >
      {children}
      <div className="content-columns">
        <section className="form-panel">
          <h2>Thành viên</h2>
          <ul className="record-list">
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
