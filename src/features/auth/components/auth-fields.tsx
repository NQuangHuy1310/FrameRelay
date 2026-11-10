"use client";

import { Controller, type Control } from "react-hook-form";
import { FieldGroup } from "@/shared/components/ui/field";
import { AuthField } from "./auth-field";

type Fields = { name: string; email: string; password: string };

export function AuthFields({
  control,
  registration,
}: {
  control: Control<Fields>;
  registration: boolean;
}) {
  const fields = [
    ...(registration
      ? [
          {
            name: "name",
            label: "Tên hiển thị",
            autoComplete: "name",
            maxLength: 100,
            placeholder: "Nhập tên hiển thị",
          } as const,
        ]
      : []),
    {
      name: "email",
      label: "Email",
      type: "email",
      autoComplete: "email",
      maxLength: 254,
      placeholder: "ban@example.com",
    } as const,
    {
      name: "password",
      label: "Mật khẩu",
      type: "password",
      maxLength: 128,
      autoComplete: registration ? "new-password" : "current-password",
      placeholder: registration
        ? "Tạo mật khẩu (12–128 ký tự)"
        : "Nhập mật khẩu của bạn",
      hint: registration
        ? "Từ 12 đến 128 ký tự. Cho phép dán và dùng trình quản lý mật khẩu."
        : undefined,
    } as const,
  ];
  return (
    <FieldGroup className="gap-4">
      {fields.map(({ name, ...props }) => (
        <Controller
          key={name}
          name={name}
          control={control}
          render={({ field, fieldState }) => (
            <AuthField
              {...props}
              {...field}
              id={field.name}
              error={fieldState.error?.message}
            />
          )}
        />
      ))}
    </FieldGroup>
  );
}
