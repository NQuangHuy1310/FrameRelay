import { headers } from "next/headers";
import { Bell, Inbox, LayoutGrid, LogIn, UsersRound } from "lucide-react";
import { getSession } from "@/features/auth/server/session";
import { UserDropdown } from "@/features/auth/components/user-dropdown";
import { SidebarNavigation } from "@/shared/components/molecules/sidebar-navigation";
import {
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
} from "@/shared/components/ui/sidebar";

export async function SessionNavigation() {
  const session = await getSession(await headers());
  const navigationItems = [
    { href: "/", label: "Tổng quan", icon: <LayoutGrid aria-hidden="true" /> },
    ...(session
      ? [
          {
            href: "/groups",
            label: "Nhóm của bạn",
            icon: <UsersRound aria-hidden="true" />,
          },
          {
            href: "/inbox",
            label: "Hàng đợi QC",
            icon: <Inbox aria-hidden="true" />,
          },
          {
            href: "/notifications",
            label: "Thông báo",
            icon: <Bell aria-hidden="true" />,
          },
        ]
      : [
          {
            href: "/login",
            label: "Đăng nhập / Đăng ký",
            icon: <LogIn aria-hidden="true" />,
          },
        ]),
  ];
  return (
    <>
      <SidebarGroup>
        <SidebarGroupContent>
          <SidebarNavigation items={navigationItems} />
        </SidebarGroupContent>
      </SidebarGroup>
      {session ? (
        <SidebarFooter className="sidebar-user-footer">
          <UserDropdown
            user={{ name: session.user.name, email: session.user.email }}
          />
        </SidebarFooter>
      ) : null}
    </>
  );
}
