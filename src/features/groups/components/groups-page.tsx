"use client";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { ContentLoading } from "@/shared/components/molecules/content-loading";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { useGroups } from "../hooks/queries";
import { CreateGroupForm } from "./create-group-form";

export function GroupsPage() {
  const query = useGroups();
  return (
    <PageLayout
      header={
        <PageHeader
          title="Nhóm của bạn"
          description="Chọn nhóm để cộng tác hoặc tạo không gian mới."
        />
      }
    >
      <div className="content-columns">
        <section className="form-panel" aria-labelledby="groups-title">
          <h2 id="groups-title">Danh sách nhóm</h2>
          {query.isPending ? <ContentLoading label="Đang tải nhóm…" /> : null}
          {query.error ? (
            <div role="alert">
              <p>{query.error.message}</p>
              <Button variant="outline" onClick={() => query.refetch()}>
                Thử lại
              </Button>
            </div>
          ) : null}
          {query.data?.length === 0 ? (
            <p>
              Bạn chưa thuộc nhóm nào. Tạo nhóm hoặc nhờ người tạo nhóm thêm
              email tài khoản của bạn.
            </p>
          ) : null}
          <ul className="record-list">
            {query.data?.map((group) => (
              <li key={group.id}>
                <Link className="record-link" href={`/groups/${group.id}`}>
                  {group.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <CreateGroupForm />
      </div>
    </PageLayout>
  );
}
