"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { groupKeys } from "../hooks/queries";
import type { GroupDetail, GroupMember } from "../schemas";

export function MemberRow({
  group,
  member,
}: {
  group: GroupDetail;
  member: GroupMember;
}) {
  const [draft, setRoles] = useState<{
    annotator: boolean;
    qc: boolean;
  } | null>(null);
  const roles = draft ?? { annotator: member.annotator, qc: member.qc };
  const cache = useQueryClient();
  const router = useRouter();
  const owner = member.userId === group.ownerId;
  const self = member.userId === group.userId;
  const mutation = useMutation({
    mutationFn: (remove: boolean) =>
      requestJson(
        `/api/groups/${group.groupId}/members/${member.id}`,
        z.object({ ok: z.boolean() }),
        {
          method: remove ? "DELETE" : "PATCH",
          body: JSON.stringify(remove ? {} : roles),
        },
      ),
    onSuccess: async (_, remove) => {
      if (remove && self) {
        cache.removeQueries({ queryKey: groupKeys.detail(group.groupId) });
        router.replace("/groups");
      }
      await cache.invalidateQueries({ queryKey: groupKeys.all });
      setRoles(null);
    },
  });
  return (
    <li className="member-row">
      <div>
        <strong>{member.name}</strong>
        {self ? " · Bạn" : ""}
        {owner ? " · Người tạo nhóm" : ""}
        <p>
          {[member.annotator ? "Annotator" : "", member.qc ? "QC" : ""]
            .filter(Boolean)
            .join(" · ") || "Quản lý nhóm"}
        </p>
      </div>
      {member.hasAssignments ? (
        <p>Đã có Job · Không thể đổi vai trò/rời nhóm</p>
      ) : null}
      {group.isOwner && !member.hasAssignments ? (
        <fieldset className="role-controls" disabled={mutation.isPending}>
          <legend>Vai trò của {member.name}</legend>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={roles.annotator}
              onChange={(event) =>
                setRoles({ ...roles, annotator: event.target.checked })
              }
            />
            Annotator
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={roles.qc}
              onChange={(event) =>
                setRoles({ ...roles, qc: event.target.checked })
              }
            />
            QC
          </label>
          <Button
            variant="outline"
            disabled={!owner && !roles.annotator && !roles.qc}
            onClick={() => mutation.mutate(false)}
          >
            Lưu vai trò
          </Button>
        </fieldset>
      ) : null}
      {!owner && !member.hasAssignments && (group.isOwner || self) ? (
        <Button
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(true)}
        >
          {self ? "Rời nhóm" : "Loại khỏi nhóm"}
        </Button>
      ) : null}
      {mutation.isSuccess && !mutation.variables ? (
        <p role="status">Đã cập nhật vai trò.</p>
      ) : null}
      {mutation.error ? (
        <p role="alert" className="field-error">
          {mutation.error.message}
        </p>
      ) : null}
    </li>
  );
}
