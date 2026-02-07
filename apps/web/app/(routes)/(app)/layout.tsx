import AppSidebar from "@/components/layout/sidebar/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";
import { headers } from "next/headers";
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
        <SidebarProvider>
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
