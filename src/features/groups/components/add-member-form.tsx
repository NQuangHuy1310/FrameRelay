"use client";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import { FieldError } from "@/shared/components/ui/field";
import { requestJson } from "@/shared/lib/http-client";
import { addMembersSchema } from "../schemas";
import { groupKeys } from "../hooks/queries";
import { useMemberOptions } from "../hooks/use-member-options";
import { MemberSelectionFields } from "./member-selection-fields";

export function AddMemberForm({
  groupId,
  memberUserIds,
}: {
  groupId: string;
  memberUserIds: string[];
}) {
  const cache = useQueryClient();
  const accounts = useMemberOptions();
  const form = useForm<
    z.input<typeof addMembersSchema>,
    unknown,
    z.output<typeof addMembersSchema>
  >({
    resolver: zodResolver(addMembersSchema),
    defaultValues: { annotatorEmails: [], qcEmails: [] },
  });
  const [annotatorEmails = [], qcEmails = []] = useWatch({
    control: form.control,
    name: ["annotatorEmails", "qcEmails"],
  });
  const mutation = useMutation({
    mutationFn: (values: z.output<typeof addMembersSchema>) =>
      requestJson(
        `/api/groups/${groupId}/members/batch`,
        z.array(z.object({ id: z.uuid() })),
        { method: "POST", body: JSON.stringify(values) },
      ),
    onSuccess: async () => {
      form.reset();
      await cache.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
  return (
    <section className="min-w-0 space-y-3 rounded-xl border bg-card p-4">
      <h2 className="text-base font-semibold">Thêm thành viên</h2>
      <form
        className="space-y-3"
        noValidate
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <MemberSelectionFields
          compact
          value={{ annotatorEmails, qcEmails }}
          disabled={mutation.isPending}
          excludedEmails={(accounts.data ?? [])
            .filter((user) => memberUserIds.includes(user.id))
            .map((user) => user.email)}
          onChange={(values) => {
            mutation.reset();
            form.setValue("annotatorEmails", values.annotatorEmails, {
              shouldValidate: true,
              shouldDirty: true,
            });
            form.setValue("qcEmails", values.qcEmails, {
              shouldValidate: true,
              shouldDirty: true,
            });
          }}
          errors={{
            annotatorEmails: form.formState.errors.annotatorEmails?.message,
            qcEmails: form.formState.errors.qcEmails?.message,
          }}
        />
        {mutation.error ? (
          <FieldError>{mutation.error.message}</FieldError>
        ) : null}
        <Button
          className="min-h-11 w-full"
          type="submit"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Đang thêm…" : "Thêm thành viên"}
        </Button>
        {mutation.isSuccess ? (
          <p role="status" className="text-sm">
            Đã thêm thành viên.
          </p>
        ) : null}
      </form>
    </section>
  );
}
