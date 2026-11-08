import Link from "next/link";
import { headers } from "next/headers";
import { getSession } from "@/features/auth/server/session";
import { LogoutButton } from "@/features/auth/components/logout-button";

export async function SessionNavigation() {
  const session = await getSession(await headers());
  if (!session) return <Link href="/login">Đăng nhập / Đăng ký</Link>;
  return <nav className="account-actions" aria-label="Tài khoản và nhóm">
    <Link href="/groups">Nhóm của bạn</Link>
    <Link href="/inbox">Hàng đợi QC</Link>
    <Link href="/notifications">Thông báo</Link>
    <Link href="/account">{session.user.name}</Link>
    <LogoutButton />
  </nav>;
}
