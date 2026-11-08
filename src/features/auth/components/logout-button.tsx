"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/components/ui/button";
import { authClient } from "../client";

export function LogoutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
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
  return <div>
    <Button variant="outline" onClick={logout} disabled={pending}>{pending ? "Đang đăng xuất…" : "Đăng xuất"}</Button>
    {error ? <p role="alert" className="field-error">{error}</p> : null}
  </div>;
}
