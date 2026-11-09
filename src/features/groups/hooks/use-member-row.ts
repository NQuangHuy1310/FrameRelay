"use client";

import { useState, type ChangeEvent } from "react";
import type { GroupDetail, GroupMember } from "../schemas";
import { useUpdateMemberMutation } from "./use-group-mutations";

export function useMemberRow(group: GroupDetail, member: GroupMember) {
  const [draft, setRoles] = useState<{ annotator: boolean; qc: boolean } | null>(null);
  const roles = draft ?? { annotator: member.annotator, qc: member.qc };
  const owner = member.userId === group.ownerId;
  const self = member.userId === group.userId;
  const mutation = useUpdateMemberMutation(group.groupId, member.id, self);
  function changeRole(role: "annotator" | "qc") {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const checked = event.target.checked;
      const other = role === "qc" ? "annotator" : "qc";
      setRoles({ ...roles, [role]: checked, [other]: checked ? false : roles[other] });
    };
  }
  function update(remove: boolean) {
    mutation.mutate({ remove, roles }, { onSuccess: () => setRoles(null) });
  }
  return {
    roles, owner, self, mutation,
    roleLabel: [member.annotator ? "Annotator" : "", member.qc ? "QC" : ""].filter(Boolean).join(" · ") || "Quản lý nhóm",
    canEdit: group.isOwner && !member.hasAssignments,
    canRemove: !owner && !member.hasAssignments && (group.isOwner || self),
    cannotSave: !owner && !roles.annotator && !roles.qc,
    saved: mutation.isSuccess && !mutation.variables.remove,
    onAnnotatorChange: changeRole("annotator"),
    onQcChange: changeRole("qc"),
    save: () => update(false),
    remove: () => update(true),
  };
}
