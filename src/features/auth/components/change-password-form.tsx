"use client";

import { Controller } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { FieldGroup } from "@/shared/components/ui/field";
import { useChangePassword } from "../hooks/use-change-password";
import { AuthField } from "./auth-field";
import {
  AuthFeedback,
  AuthFormActions,
  AuthFormLayout,
} from "./auth-form-layout";

const passwordFields = [
  {
    name: "currentPassword",
    label: "Mật khẩu hiện tại",
    autoComplete: "current-password",
    placeholder: "Nhập mật khẩu hiện tại",
  },
  {
    name: "newPassword",
    label: "Mật khẩu mới",
    autoComplete: "new-password",
    placeholder: "Tạo mật khẩu mới (12–128 ký tự)",
  },
  {
    name: "confirmPassword",
    label: "Xác nhận mật khẩu mới",
    placeholder: "Nhập lại mật khẩu mới",
    autoComplete: "new-password",
  },
] as const;

export function ChangePasswordForm() {
  const { form, submit, success } = useChangePassword();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  return (
    <AuthFormLayout onSubmit={handleSubmit(submit)} pending={isSubmitting}>
      <p
        className="rounded-lg bg-muted/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground"
        id="password-hint"
      >
        Dùng 12–128 ký tự. Các phiên đăng nhập khác sẽ được đăng xuất sau khi
        đổi.
      </p>
      <fieldset disabled={isSubmitting} className="min-w-0">
        <FieldGroup className="gap-4">
          {passwordFields.map(({ name, label, autoComplete, placeholder }) => (
            <Controller
              key={name}
              name={name}
              control={control}
              render={({ field, fieldState }) => (
                <AuthField
                  {...field}
                  id={name}
                  label={label}
                  type="password"
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  maxLength={128}
                  error={fieldState.error?.message}
                  aria-describedby="password-hint"
                />
              )}
            />
          ))}
        </FieldGroup>
      </fieldset>
      <AuthFeedback
        error={errors.root?.server?.message}
        success={
          success && !isDirty
            ? "Đã đổi mật khẩu. Các phiên đăng nhập khác đã được đăng xuất."
            : undefined
        }
      />
      <AuthFormActions>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Đang lưu…" : "Lưu mật khẩu mới"}
        </Button>
      </AuthFormActions>
    </AuthFormLayout>
  );
}
