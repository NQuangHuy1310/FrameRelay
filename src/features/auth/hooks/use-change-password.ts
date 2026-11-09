"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "../client";
import { changePasswordSchema } from "../schemas";

export function useChangePassword() {
  const [success, setSuccess] = useState(false);
  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    mode: "onBlur",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function submit(values: z.infer<typeof changePasswordSchema>) {
    setSuccess(false);
    form.clearErrors("root");
    try {
      const result = await authClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: true,
      });
      if (result.error) {
        if (result.error.code === "INVALID_PASSWORD") {
          form.setError(
            "currentPassword",
            { message: "Mật khẩu hiện tại không đúng." },
            { shouldFocus: true },
          );
        } else {
          form.setError("root.server", {
            message:
              "Chưa đổi được mật khẩu. Vui lòng kiểm tra phiên đăng nhập và thử lại.",
          });
        }
        return;
      }
      form.reset();
      setSuccess(true);
    } catch {
      form.setError("root.server", {
        message: "Không kết nối được máy chủ. Vui lòng thử lại.",
      });
    }
  }

  return { form, submit, success };
}
