import { Bell, Blocks, Boxes, History, PenSquare } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../../ui/sidebar";
import NavUser from "./nav-user";
import AppSidebarMenu from "./app-sidebar-menu";
import Link from "next/link";
import Image from "next/image";

const menuItems = [
  {
    title: "Chat",
    url: "/",
    icon: <PenSquare />,
  },
  {
    title: "History",
    url: "/history",
    icon: <History />,
  },
  {
    title: "Apps",
    url: "/apps",
    icon: <Blocks />,
  },
  {
    title: "Notifications",
    url: "/notifications",
    icon: <Bell />,
  },
];

export default function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/">
                <Boxes className="size-5! text-primary" />
                {/* <Image
                  src="/shusui-logo.png"
                  alt="Shusui Logo"
                  width={48}
                  height={48}
                /> */}
                <span className="text-xl font-serif font-semibold">Shusui</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <AppSidebarMenu menuItems={menuItems} />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
