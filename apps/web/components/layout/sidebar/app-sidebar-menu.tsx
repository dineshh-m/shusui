"use client";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface AppSidebarMenuProps {
  menuItems: {
    title: string;
    url: string;
    icon: React.ReactNode;
  }[];
}

export default function AppSidebarMenu({ menuItems }: AppSidebarMenuProps) {
  const pathname = usePathname();
  return (
    <SidebarMenu>
      {menuItems.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.url}
            className={cn(pathname !== item.url && "text-muted-foreground")}
          >
            <Link href={item.url}>
              {item.icon}
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
