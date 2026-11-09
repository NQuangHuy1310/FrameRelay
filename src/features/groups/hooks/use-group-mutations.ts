"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { requestJson } from "@/shared/lib/http-client";
import { addMemberSchema, createGroupSchema, groupIdSchema } from "../schemas";
import { groupKeys } from "./queries";

export function useCreateGroupMutation() {
  const cache = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (values: z.output<typeof createGroupSchema>) =>
      requestJson("/api/groups", z.object({ id: groupIdSchema }), {
        method: "POST",
        body: JSON.stringify(values),
      }),
    onSuccess: async ({ id }) => {
      await cache.invalidateQueries({ queryKey: groupKeys.all });
      router.push(`/groups/${id}`);
    },
  });
}

export function useAddMemberMutation(groupId: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (values: z.output<typeof addMemberSchema>) =>
      requestJson(
        `/api/groups/${groupId}/members`,
        z.object({ id: z.uuid() }),
        {
          method: "POST",
          body: JSON.stringify(values),
        },
      ),
    onSuccess: () => cache.invalidateQueries({ queryKey: groupKeys.all }),
  });
}

type MemberUpdate = {
  remove: boolean;
  roles: { annotator: boolean; qc: boolean };
};

export function useUpdateMemberMutation(
  groupId: string,
  memberId: string,
  self: boolean,
) {
  const cache = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: ({ remove, roles }: MemberUpdate) =>
      requestJson(
        `/api/groups/${groupId}/members/${memberId}`,
        z.object({ ok: z.boolean() }),
        {
          method: remove ? "DELETE" : "PATCH",
          body: JSON.stringify(remove ? {} : roles),
        },
      ),
    onSuccess: async (_, { remove }) => {
      if (remove && self) {
        cache.removeQueries({ queryKey: groupKeys.detail(groupId) });
        router.replace("/groups");
      }
      await cache.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
}
