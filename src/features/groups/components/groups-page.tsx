"use client";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";
import { useGroups } from "../hooks/queries";
import { CreateGroupForm } from "./create-group-form";

export function GroupsPage() {
  const query = useGroups();
  return <>
    <div className="page-heading"><div>
      <p className="eyebrow">KHÔNG GIAN PHỐI HỢP</p>
      <h1>Nhóm của bạn</h1>
      <p className="intro">Chọn nhóm để cộng tác hoặc tạo không gian mới.</p>
    </div></div>
    <div className="content-columns">
      <section className="form-panel" aria-labelledby="groups-title">
        <h2 id="groups-title">Danh sách nhóm</h2>
        {query.isPending ? <p role="status">Đang tải nhóm…</p> : null}
        {query.error ? <div role="alert"><p>{query.error.message}</p><Button variant="outline" onClick={() => query.refetch()}>Thử lại</Button></div> : null}
        {query.data?.length === 0 ? <p>Bạn chưa thuộc nhóm nào. Tạo nhóm hoặc nhờ người tạo nhóm thêm email tài khoản của bạn.</p> : null}
        <ul className="record-list">{query.data?.map((group) => <li key={group.id}>
          <Link className="record-link" href={`/groups/${group.id}`}>{group.name}</Link>
        </li>)}</ul>
      </section>
      <CreateGroupForm />
    </div>
  </>;
}
