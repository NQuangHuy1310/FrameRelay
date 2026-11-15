"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/components/ui/sidebar";

type NavigationItem = {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: React.ReactNode;
};

export function SidebarNavigation({ items }: { items: NavigationItem[] }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <nav aria-label="Điều hướng chính">
      <SidebarMenu className="gap-1">
        {items.map(({ href, label, icon, badge }) => {
          const active =
            href === "/" ? pathname === href : pathname.startsWith(href);
          return (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                render={<Link href={href} />}
                className="nav-item"
                isActive={active}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpenMobile(false)}
              >
                {icon}
                <span>{label}</span>
                {badge}
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </nav>
  );
}
