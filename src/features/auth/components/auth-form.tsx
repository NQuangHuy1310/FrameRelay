"use client";

import { Button } from "@/shared/components/ui/button";
import { useAuthenticate } from "../hooks/use-authenticate";
import { AuthFields } from "./auth-fields";
import { AuthFeedback, AuthFormLayout } from "./auth-form-layout";

export function AuthForm() {
  const { form, registration, error, submit, toggleRegistration } =
    useAuthenticate();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = form;
  return (
    <section
      className="w-full min-w-0 max-w-100 wrap-anywhere **:data-[slot=input]:h-12 **:data-[slot=field-label]:text-sm **:data-[slot=field-description]:text-xs"
      aria-labelledby="auth-title"
    >
      <h1 id="auth-title" className="text-[30px]! tracking-[-0.8px]!">
        {registration ? "Tạo tài khoản" : "Đăng nhập"}
      </h1>
      <p className="text-sm text-muted-foreground">
        {registration
          ? "Tạo tài khoản để bắt đầu phối hợp cùng nhóm của bạn."
          : "Chào mừng bạn trở lại. Đăng nhập để tiếp tục công việc."}
      </p>
      <AuthFormLayout
        className="mt-8 flex flex-col gap-6"
        onSubmit={handleSubmit(submit)}
        pending={isSubmitting}
      >
        <fieldset disabled={isSubmitting}>
          <AuthFields control={control} registration={registration} />
        </fieldset>
        <AuthFeedback error={error} />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting
            ? "Đang xử lý…"
            : registration
              ? "Đăng ký"
              : "Đăng nhập"}
        </Button>
      </AuthFormLayout>
      <button
        type="button"
        className="mt-4 min-h-11 w-full px-0! py-2 text-center text-[13px] text-primary underline underline-offset-4"
        disabled={isSubmitting}
        onClick={toggleRegistration}
      >
        {registration
          ? "Đã có tài khoản? Đăng nhập"
          : "Chưa có tài khoản? Đăng ký"}
      </button>
    </section>
  );
}
