import AppSidebar from "@/components/layout/sidebar/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data, error } = await authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  if (data) {
    console.log("User session:", data);
  } else if (error) {
    console.error("Error fetching session:", error);
  }

  if (!data) {
    redirect("/login");
  }

  return (
    <>
      <main>
        <SidebarProvider defaultOpen={defaultOpen}>
          <AppSidebar />
          <div className="p-2 w-12">
            <SidebarTrigger className="w-full mx-auto" />
          </div>
          <div className="w-full min-h-full flex flex-col">{children}</div>
        </SidebarProvider>
      </main>
    </>
  );
}
