"use client";

import Link from "next/link";
import { ChevronDown, KeyRound, LogOut, UserRound } from "lucide-react";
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
      className="flex min-h-11 max-w-64 items-center gap-2 rounded-lg px-2! py-1.5 text-left text-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-accent"
      title={user.name}
      disabled={pending}
      aria-label="Mở menu tài khoản"
    >
      <Avatar>
        <AvatarFallback>{initials || "U"}</AvatarFallback>
      </Avatar>
      <span className="hidden min-w-0 flex-col sm:flex">
        <span className="truncate text-[13px] leading-5 font-semibold">
          {user.name}
        </span>
        <span className="text-[11px] leading-4 text-muted-foreground">
          {pending ? "Đang đăng xuất…" : "Tài khoản cá nhân"}
        </span>
      </span>
      <ChevronDown
        className="hidden shrink-0 text-muted-foreground sm:block"
        aria-hidden="true"
        size={14}
      />
    </DropdownMenuTrigger>
  );
}

export function UserDropdown({ user }: { user: User }) {
  const { signOut, pending, error } = useSignOut();
  const actions = [
    { href: "/account", label: "Thông tin cá nhân", icon: UserRound },
    {
      href: "/account?section=password#password",
      label: "Đổi mật khẩu",
      icon: KeyRound,
    },
  ];
  return (
    <div className="min-w-0">
      <DropdownMenu>
        <UserMenuTrigger user={user} pending={pending} />
        <DropdownMenuContent
          side="bottom"
          align="end"
          sideOffset={8}
          className="w-64 max-w-[calc(100vw-24px)] p-1.5 [&_[data-slot=dropdown-menu-item]]:min-h-11 [&_[data-slot=dropdown-menu-item]]:gap-2.5 [&_[data-slot=dropdown-menu-item]]:px-2.5 [&_[data-slot=dropdown-menu-item]]:py-2 [&_[data-slot=dropdown-menu-item]]:text-[13px]"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="flex flex-col gap-1 px-2.5 py-2 wrap-anywhere">
              <span className="text-[13px] font-semibold text-foreground">
                {user.name}
              </span>
              <span className="text-xs">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {actions.map(({ href, label, icon: Icon }) => (
              <DropdownMenuItem key={href} render={<Link href={href} />}>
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
