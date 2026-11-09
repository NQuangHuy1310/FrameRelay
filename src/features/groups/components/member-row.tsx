"use client";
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
  const { self, owner, mutation } = state;
  return (
    <li className="flex flex-col items-start gap-3 [&_p]:my-1 [&_p]:text-[13px] [&_p]:text-muted-foreground">
      <div>
        <strong>{member.name}</strong>
        {self ? " · Bạn" : ""}
        {owner ? " · Người tạo nhóm" : ""}
        <p>{state.roleLabel}</p>
      </div>
      {member.hasAssignments ? (
        <p>Đã có Job · Không thể đổi vai trò/rời nhóm</p>
      ) : null}
      {state.canEdit ? <MemberRoleControls state={state} name={member.name} /> : null}
      {state.canRemove ? (
        <Button
          variant="outline"
          disabled={mutation.isPending}
          onClick={state.remove}
        >
          {self ? "Rời nhóm" : "Loại khỏi nhóm"}
        </Button>
      ) : null}
      {state.saved ? (
        <p role="status">Đã cập nhật vai trò.</p>
      ) : null}
      {mutation.error ? (
        <p role="alert" className="text-[13px] text-destructive empty:hidden">
          {mutation.error.message}
        </p>
      ) : null}
    </li>
  );
}

function MemberRoleControls({ state, name }: { state: ReturnType<typeof useMemberRow>; name: string }) {
  const { roles, mutation } = state;
  return (
    <fieldset className="flex flex-wrap items-center gap-3" disabled={mutation.isPending}>
      <legend>Vai trò của {name}</legend>
      <label className="mr-3 inline-flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-[18px] min-h-[18px] accent-primary"
          checked={roles.annotator}
          onChange={state.onAnnotatorChange}
        />
        Annotator
      </label>
      <label className="mr-3 inline-flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-[18px] min-h-[18px] accent-primary"
          checked={roles.qc}
          onChange={state.onQcChange}
        />
        QC
      </label>
      <Button
        variant="outline"
        disabled={state.cannotSave}
        onClick={state.save}
      >
        Lưu vai trò
      </Button>
    </fieldset>
  );
}
