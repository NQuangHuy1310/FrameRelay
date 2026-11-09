"use client";

import Link from "next/link";
import { ChevronsUpDown, KeyRound, LogOut, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { useSidebar } from "@/shared/components/ui/sidebar";
import { useSignOut } from "../hooks/use-sign-out";
import { AuthFeedback } from "./auth-form-layout";

type User = { name: string; email: string };

function UserMenuTrigger({ user, pending }: { user: User; pending: boolean }) {
  const initials = user.name
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("vi");

  return (
    <DropdownMenuTrigger
      className="user-menu-trigger"
      disabled={pending}
      aria-label="Mở menu tài khoản"
    >
      <Avatar>
        <AvatarFallback>{initials || "U"}</AvatarFallback>
      </Avatar>
      <span className="user-menu-summary">
        <span className="user-menu-name">{user.name}</span>
        <span className="user-menu-caption">
          {pending ? "Đang đăng xuất…" : "Tài khoản cá nhân"}
        </span>
      </span>
      <ChevronsUpDown aria-hidden="true" size={16} />
    </DropdownMenuTrigger>
  );
}

export function UserDropdown({ user }: { user: User }) {
  const { signOut, pending, error } = useSignOut();
  const { isMobile, setOpenMobile } = useSidebar();
  const actions = [
    { href: "/account", label: "Thông tin cá nhân", icon: UserRound },
    {
      href: "/account?section=password#password",
      label: "Đổi mật khẩu",
      icon: KeyRound,
    },
  ];
  return (
    <div className="user-menu">
      <DropdownMenu>
        <UserMenuTrigger user={user} pending={pending} />
        <DropdownMenuContent
          side={isMobile ? "top" : "right"}
          align="end"
          sideOffset={8}
          className="user-menu-content"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="user-menu-identity">
              <span>{user.name}</span>
              <span>{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {actions.map(({ href, label, icon: Icon }) => (
              <DropdownMenuItem
                key={href}
                render={<Link href={href} />}
                onClick={() => setOpenMobile(false)}
              >
                <Icon aria-hidden="true" />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            disabled={pending}
            onClick={() => {
              setOpenMobile(false);
              void signOut();
            }}
          >
            <LogOut aria-hidden="true" />
            Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AuthFeedback error={error} />
    </div>
  );
}
