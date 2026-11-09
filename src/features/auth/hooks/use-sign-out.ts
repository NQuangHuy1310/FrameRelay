"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "../client";

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error("Sign out failed");
      queryClient.clear();
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Chưa đăng xuất được. Vui lòng thử lại.");
      setPending(false);
    }
  }

  return { signOut, pending, error };
}
