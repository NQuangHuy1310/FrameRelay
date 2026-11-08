import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSession } from "@/features/auth/server/session";
import { LogoutButton } from "@/features/auth/components/logout-button";

async function Account() {
  const session = await getSession(await headers());
  if (!session) redirect("/login");
  return <section className="form-panel">
    <p className="eyebrow">PHIÊN ĐĂNG NHẬP</p>
    <h1>Tài khoản của bạn</h1>
    <p>{session.user.name}</p>
    <p>{session.user.email}</p>
    <LogoutButton />
  </section>;
}

export default function AccountPage() {
  return <Suspense fallback={<p role="status">Đang kiểm tra phiên đăng nhập…</p>}><Account /></Suspense>;
}
