"use client";

import { useState } from "react";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useMemberRow } from "../hooks/use-member-row";
import type { GroupDetail, GroupMember } from "../schemas";

export function MemberRow({
  group,
  member,
}: {
  group: GroupDetail;
  member: GroupMember;
}) {
  const state = useMemberRow(group, member);
  return (
    <li className="min-w-0 space-y-4 rounded-xl border bg-card p-4 wrap-anywhere">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary"
        >
          {member.name.trim().slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <strong className="text-sm">{member.name}</strong>
          <span className="text-xs text-muted-foreground">
            {state.self ? " · Bạn" : ""}
            {state.owner ? " · Người tạo nhóm" : ""}
          </span>
          <p className="mt-1 text-sm text-muted-foreground">
            {state.roleLabel}
          </p>
        </div>
      </div>
      <MemberJobs member={member} groupId={group.groupId} />
      {member.hasAssignments ? (
        <p className="flex items-start gap-3 rounded-lg border border-primary/25 border-l-4 border-l-primary bg-primary/10 p-3 text-sm font-medium leading-relaxed text-primary">
          <LockKeyhole aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          Đã được gán Job. Không thể đổi vai trò, loại khỏi nhóm hoặc rời nhóm.
        </p>
      ) : null}
      {state.canEdit ? (
        <MemberRoleControls state={state} name={member.name} />
      ) : null}
      {state.canRemove ? (
        <MemberRemoval state={state} name={member.name} />
      ) : null}
      {state.saved ? (
        <p role="status" className="text-sm text-primary">
          Đã cập nhật vai trò.
        </p>
      ) : null}
      {state.mutation.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.mutation.error.message}
        </p>
      ) : null}
    </li>
  );
}

function MemberJobs({
  member,
  groupId,
}: {
  member: GroupMember;
  groupId: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">
        Job được phân công{member.jobs.length ? ` · ${member.jobs.length}` : ""}
      </p>
      {member.jobs.length ? (
        <div className="grid gap-2">
          {member.jobs.map((job) => (
            <Link
              key={job.id}
              href={`/groups/${groupId}/jobs/${job.id}`}
              className="grid min-h-11 gap-1 rounded-lg border p-3 text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="font-medium text-primary">{job.name}</span>
              <span className="text-xs text-muted-foreground">
                Task: {job.taskName} · {job.role} · Frame {job.frameStart}–
                {job.frameEnd}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {member.hasAssignments
            ? "Không có Job trong phạm vi bạn được xem."
            : "Chưa được gán Job."}
        </p>
      )}
    </div>
  );
}

function MemberRoleControls({
  state,
  name,
}: {
  state: ReturnType<typeof useMemberRow>;
  name: string;
}) {
  return (
    <details className="border-t pt-3">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-primary">
        Chỉnh vai trò
      </summary>
      <fieldset
        className="flex flex-wrap items-end gap-3 pt-2"
        disabled={state.mutation.isPending}
      >
        <label className="grid flex-1 gap-2 text-xs font-medium">
          Vai trò<span className="sr-only"> của {name}</span>
          <select
            className="min-h-11 w-full rounded-md border bg-card px-3 text-sm"
            value={
              state.roles.annotator
                ? "annotator"
                : state.roles.qc
                  ? "qc"
                  : "owner"
            }
            onChange={(event) => state.setRole(event.target.value)}
          >
            {state.owner ? <option value="owner">Quản lý nhóm</option> : null}
            <option value="annotator">Annotator</option>
            <option value="qc">QC</option>
          </select>
        </label>
        <Button
          className="min-h-11"
          variant="outline"
          disabled={state.cannotSave || state.mutation.isPending}
          onClick={state.save}
        >
          {state.mutation.isPending ? "Đang lưu…" : "Lưu vai trò"}
        </Button>
      </fieldset>
    </details>
  );
}

function MemberRemoval({
  state,
  name,
}: {
  state: ReturnType<typeof useMemberRow>;
  name: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const label = state.self ? "Rời nhóm" : "Loại khỏi nhóm";
  if (!confirming)
    return (
      <Button
        variant="ghost"
        className="min-h-11 text-destructive"
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>
    );
  return (
    <div className="space-y-2 rounded-lg border border-destructive/30 p-3">
      <p className="text-sm">
        {state.self ? "Bạn muốn rời nhóm này?" : `Loại ${name} khỏi nhóm?`}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="destructive"
          className="min-h-11"
          disabled={state.mutation.isPending}
          onClick={state.remove}
        >
          {state.mutation.isPending
            ? "Đang xử lý…"
            : `Xác nhận ${label.toLowerCase()}`}
        </Button>
        <Button
          variant="outline"
          className="min-h-11"
          disabled={state.mutation.isPending}
          onClick={() => setConfirming(false)}
        >
          Hủy
        </Button>
      </div>
    </div>
  );
}
