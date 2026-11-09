"use client";
import { Button } from "@/shared/components/ui/button";
import { useAddMemberForm } from "../hooks/use-add-member-form";

export function AddMemberForm({ groupId }: { groupId: string }) {
  const state = useAddMemberForm(groupId);
  const { form, mutation, onSubmit, missingRole } = state;

  return (
    <section className="min-w-0 rounded-xl border bg-card p-5 wrap-anywhere min-[761px]:p-7">
      <h2 className="text-xl font-semibold">Thêm thành viên</h2>
      <p className="intro">
        Nhập email tài khoản đã đăng ký và chọn một vai trò.
      </p>
      <form className="mt-6 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        <MemberFields state={state} />
        {form.formState.errors.root ? (
          <p role="alert">{form.formState.errors.root.message}</p>
        ) : null}
        {missingRole ? (
          <p role="alert" className="text-[13px] text-destructive empty:hidden">
            Chọn ít nhất một vai trò.
          </p>
        ) : null}
        {mutation.error ? (
          <p role="alert" className="text-[13px] text-destructive empty:hidden">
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

function MemberFields({ state }: { state: ReturnType<typeof useAddMemberForm> }) {
  const { form, annotatorField, qcField } = state;
  return (
    <>
        <label className="text-sm" htmlFor="member-email">
          Email thành viên
        </label>
        <input
          id="member-email"
          className="min-h-11 w-full min-w-0 rounded-md border bg-card px-3 py-2.5 text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
          type="email"
          maxLength={254}
          autoComplete="off"
          {...form.register("email")}
          aria-describedby="member-email-error"
          aria-invalid={!!form.formState.errors.email}
        />
        <span
          id="member-email-error"
          role="alert"
          className="text-[13px] text-destructive empty:hidden"
        >
          {form.formState.errors.email?.message}
        </span>
        <fieldset>
          <legend>Vai trò trong nhóm</legend>
          <label className="mr-3 inline-flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4.5 min-h-4.5 accent-primary"
              {...annotatorField}
            />
            Annotator
          </label>
          <label className="mr-3 inline-flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4.5 min-h-4.5 accent-primary"
              {...qcField}
            />
            QC
          </label>
        </fieldset>
    </>
  );
}
