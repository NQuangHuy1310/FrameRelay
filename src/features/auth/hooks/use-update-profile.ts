"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "../client";
import { profileSchema } from "../schemas";

export function useUpdateProfile(name: string) {
  const router = useRouter();
  const [success, setSuccess] = useState(false);
  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name },
    mode: "onBlur",
  });

  async function submit(values: z.infer<typeof profileSchema>) {
    setSuccess(false);
    form.clearErrors("root");
    try {
      const result = await authClient.updateUser(values);
      if (result.error) {
        form.setError("root.server", {
          message:
            "Chưa lưu được thông tin. Vui lòng kiểm tra phiên đăng nhập và thử lại.",
        });
        return;
      }
      form.reset(values);
      setSuccess(true);
      router.refresh();
    } catch {
      form.setError("root.server", {
        message: "Không kết nối được máy chủ. Vui lòng thử lại.",
      });
    }
  }

  function cancel() {
    form.reset();
    setSuccess(false);
  }

  return { form, submit, cancel, success };
}
