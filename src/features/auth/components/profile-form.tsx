"use client";

import { Controller } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import { useUpdateProfile } from "../hooks/use-update-profile";
import { AuthField } from "./auth-field";
import {
  AuthFeedback,
  AuthFormActions,
  AuthFormLayout,
} from "./auth-form-layout";

export function ProfileForm({ name }: { name: string }) {
  const { form, submit, cancel, success } = useUpdateProfile(name);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = form;
  return (
    <AuthFormLayout onSubmit={handleSubmit(submit)} pending={isSubmitting}>
      <fieldset disabled={isSubmitting} className="min-w-0">
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <AuthField
              {...field}
              id="profile-name"
              label="Tên hiển thị"
              autoComplete="name"
              placeholder="Nhập tên hiển thị"
              maxLength={100}
              error={fieldState.error?.message}
              hint="Tên giúp các thành viên nhận ra bạn trong nhóm. Tối đa 100 ký tự."
            />
          )}
        />
      </fieldset>
      <AuthFeedback
        error={errors.root?.server?.message}
        success={
          success && !isDirty ? "Đã cập nhật thông tin cá nhân." : undefined
        }
      />
      <AuthFormActions>
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Đang lưu…" : "Lưu thay đổi"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={cancel}
          disabled={isSubmitting || !isDirty}
        >
          Hủy thay đổi
        </Button>
      </AuthFormActions>
    </AuthFormLayout>
  );
}
