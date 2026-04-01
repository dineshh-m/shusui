"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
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
      {menuItems.map((item) =>
        item.title === "History" ? (
          <Collapsible key={item.url} defaultOpen className="group/collapsible">
            <SidebarMenuSubItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.url}
                  className={cn(
                    pathname !== item.url && "text-muted-foreground",
                  )}
                >
                  <Link href={item.url}>
                    {item.icon}
                    <span>{item.title}</span>
                    <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                  </Link>
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>Hello</SidebarMenuSubItem>
                  <SidebarMenuSubItem>Hello</SidebarMenuSubItem>
                  <SidebarMenuSubItem>Hello</SidebarMenuSubItem>
                  <SidebarMenuSubItem>Hello</SidebarMenuSubItem>
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuSubItem>
          </Collapsible>
        ) : (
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
        ),
      )}
    </SidebarMenu>
  );
}
