"use client";

import { Button } from "@/shared/components/ui/button";
import { useAuthenticate } from "../hooks/use-authenticate";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { AuthField } from "./auth-field";
import {
  AuthFeedback,
  AuthFormActions,
  AuthFormLayout,
} from "./auth-form-layout";

export function AuthForm() {
  const { form, registration, error, submit, toggleRegistration } =
    useAuthenticate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;
  return (
    <section
      className="form-panel mx-auto my-4 w-full max-w-[520px]"
      aria-labelledby="auth-title"
    >
      <p className="eyebrow">TÀI KHOẢN</p>
      <h1 id="auth-title" className="text-2xl! tracking-tight!">
        {registration ? "Tạo tài khoản" : "Đăng nhập"}
      </h1>
      <p className="intro">
        Phối hợp Annotation và QC trong không gian nhóm của bạn.
      </p>
      <AuthFormLayout onSubmit={handleSubmit(submit)} pending={isSubmitting}>
        <fieldset disabled={isSubmitting} className="space-y-4">
          <AuthFields
            register={register}
            errors={errors}
            registration={registration}
          />
        </fieldset>
        <AuthFeedback error={error} />
        <AuthFormActions>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Đang xử lý…"
              : registration
                ? "Đăng ký"
                : "Đăng nhập"}
          </Button>
        </AuthFormActions>
      </AuthFormLayout>
      <button
        type="button"
        className="text-button min-h-11"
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

type Fields = { name: string; email: string; password: string };

function AuthFields({
  register,
  errors,
  registration,
}: {
  register: UseFormRegister<Fields>;
  errors: FieldErrors<Fields>;
  registration: boolean;
}) {
  return (
    <>
      {registration ? (
        <AuthField
          id="name"
          label="Tên hiển thị"
          autoComplete="name"
          maxLength={100}
          placeholder="Nhập tên hiển thị"
          {...register("name")}
          error={errors.name?.message}
        />
      ) : null}
      <AuthField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        maxLength={254}
        placeholder="ban@example.com"
        {...register("email")}
        error={errors.email?.message}
      />
      <AuthField
        id="password"
        label="Mật khẩu"
        type="password"
        maxLength={128}
        autoComplete={registration ? "new-password" : "current-password"}
        placeholder={
          registration ? "Tạo mật khẩu (12–128 ký tự)" : "Nhập mật khẩu của bạn"
        }
        {...register("password")}
        error={errors.password?.message}
        hint={
          registration
            ? "Từ 12 đến 128 ký tự. Cho phép dán và dùng trình quản lý mật khẩu."
            : undefined
        }
      />
    </>
  );
}
