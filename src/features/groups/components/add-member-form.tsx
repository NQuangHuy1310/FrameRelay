"use client";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import { requestJson } from "@/shared/lib/http-client";
import { addMemberSchema } from "../schemas";
import { groupKeys } from "../hooks/queries";

export function AddMemberForm({ groupId }: { groupId: string }) {
  const cache = useQueryClient();
  const form = useForm({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { email: "", annotator: true, qc: false },
  });
  const [annotator, qc] = useWatch({
    control: form.control,
    name: ["annotator", "qc"],
  });
  const mutation = useMutation({
    mutationFn: (values: z.infer<typeof addMemberSchema>) =>
      requestJson(
        `/api/groups/${groupId}/members`,
        z.object({ id: z.uuid() }),
        {
          method: "POST",
          body: JSON.stringify(values),
        },
      ),
    onSuccess: async () => {
      form.reset();
      await cache.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
  return (
    <section className="form-panel">
      <h2>Thêm thành viên</h2>
      <p className="intro">
        Nhập email tài khoản đã đăng ký. Có thể chọn cả hai vai trò.
      </p>
      <form
        className="stack-form"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        noValidate
      >
        <label htmlFor="member-email">Email thành viên</label>
        <input
          id="member-email"
          type="email"
          maxLength={254}
          autoComplete="off"
          {...form.register("email")}
          aria-describedby="member-email-error"
          aria-invalid={!!form.formState.errors.email}
        />
        <span id="member-email-error" role="alert" className="field-error">
          {form.formState.errors.email?.message}
        </span>
        <fieldset>
          <legend>Vai trò trong nhóm</legend>
          <label className="checkbox-label">
            <input type="checkbox" {...form.register("annotator")} />
            Annotator
          </label>
          <label className="checkbox-label">
            <input type="checkbox" {...form.register("qc")} />
            QC
          </label>
        </fieldset>
        {form.formState.errors.root ? (
          <p role="alert">{form.formState.errors.root.message}</p>
        ) : null}
        {!annotator && !qc ? (
          <p role="alert" className="field-error">
            Chọn ít nhất một vai trò.
          </p>
        ) : null}
        {mutation.error ? (
          <p role="alert" className="field-error">
            {mutation.error.message}
          </p>
        ) : null}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Đang thêm…" : "Thêm thành viên"}
        </Button>
        {mutation.isSuccess ? <p role="status">Đã thêm thành viên.</p> : null}
      </form>
    </section>
  );
}
