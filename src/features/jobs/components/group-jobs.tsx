"use client";
import Link from "next/link";
import type { GroupDetail } from "@/features/groups/schemas";
import { Button } from "@/shared/components/ui/button";
import { useJobs } from "../hooks/queries";
import { CreateJobForm } from "./create-job-form";

export function GroupJobs({ group }: { group: GroupDetail }) {
  const query = useJobs(group.groupId);
  return <div className="content-columns workspace-section">
    <section className="form-panel" aria-labelledby="job-list-title">
      <h2 id="job-list-title">Job trong nhóm</h2>
      {query.isPending ? <p role="status">Đang tải Job…</p> : null}
      {query.error ? <div role="alert"><p>{query.error.message}</p><Button variant="outline" onClick={() => query.refetch()}>Thử lại</Button></div> : null}
      {query.data?.length === 0 ? <p>Chưa có Job trong phạm vi bạn được xem.</p> : null}
      <ul className="record-list">{query.data?.map((job) => <li key={job.id}>
        <Link className="record-link" href={`/jobs/${job.id}`}>{job.name}</Link>
        <p>Frame {job.frameStart}–{job.frameEnd} · {job.frameEnd - job.frameStart + 1} frame</p>
      </li>)}</ul>
    </section>
    {group.isOwner ? <CreateJobForm group={group} /> : null}
  </div>;
}
