"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/shared/components/ui/button";
import { registrationSchema } from "../schemas";
import { authClient } from "../client";
import { AuthFields } from "./auth-fields";

export function AuthForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [registration, setRegistration] = useState(false);
  const [error, setError] = useState("");
  const schema = registration ? registrationSchema : registrationSchema.extend({
    name: z.string(), password: z.string().min(1, "Nhập mật khẩu.").max(128),
  });
  const { register, handleSubmit, formState, reset } = useForm({
    resolver: zodResolver(schema), defaultValues: { name: "", email: "", password: "" },
  });
  async function submit(values: z.infer<typeof schema>) {
    setError("");
    try {
      const result = registration ? await authClient.signUp.email(values) : await authClient.signIn.email(values);
      if (result.error) {
        setError(registration ? "Không thể tạo tài khoản. Kiểm tra thông tin hoặc dùng email khác." : "Email hoặc mật khẩu không đúng.");
        return;
      }
      queryClient.clear();
      router.replace("/account");
      router.refresh();
    } catch {
      setError("Không kết nối được máy chủ. Vui lòng thử lại.");
    }
  }
  return <section className="form-panel auth-panel" aria-labelledby="auth-title">
    <p className="eyebrow">TÀI KHOẢN LOCAL</p>
    <h1 id="auth-title">{registration ? "Tạo tài khoản" : "Đăng nhập"}</h1>
    <p className="intro">Phối hợp Annotation và QC trong không gian nhóm của bạn.</p>
    <form className="stack-form" onSubmit={handleSubmit(submit)} noValidate>
      <AuthFields register={register} errors={formState.errors} registration={registration} />
      {error ? <p role="alert" className="field-error">{error}</p> : null}
      <Button type="submit" disabled={formState.isSubmitting}>{formState.isSubmitting ? "Đang xử lý…" : registration ? "Đăng ký" : "Đăng nhập"}</Button>
    </form>
    <button className="text-button" disabled={formState.isSubmitting} onClick={() => { setRegistration(!registration); setError(""); reset(); }}>
      {registration ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}
    </button>
  </section>;
}
