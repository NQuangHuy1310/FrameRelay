"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "../client";
import { loginSchema, registrationSchema } from "../schemas";

const signInFormSchema = loginSchema.extend({ name: z.string() });

export function useAuthenticate() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [registration, setRegistration] = useState(false);
  const [error, setError] = useState("");
  const form = useForm({
    resolver: zodResolver(registration ? registrationSchema : signInFormSchema),
    defaultValues: { name: "", email: "", password: "" },
    mode: "onBlur",
  });

  async function submit(values: z.infer<typeof registrationSchema>) {
    setError("");
    try {
      const result = registration
        ? await authClient.signUp.email(values)
        : await authClient.signIn.email({
            email: values.email,
            password: values.password,
          });
      if (result.error) {
        setError(
          registration
            ? "Không thể tạo tài khoản. Kiểm tra thông tin hoặc dùng email khác."
            : "Email hoặc mật khẩu không đúng.",
        );
        return;
      }
      queryClient.clear();
      router.replace("/account");
      router.refresh();
    } catch {
      setError("Không kết nối được máy chủ. Vui lòng thử lại.");
    }
  }

  function toggleRegistration() {
    setRegistration((value) => !value);
    setError("");
    form.reset();
  }

  return { form, registration, error, submit, toggleRegistration };
}
