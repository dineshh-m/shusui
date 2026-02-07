import { authClient } from "@/lib/auth-client";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function AuthLayout({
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
    redirect("/");
  } else if (error) {
    console.error("Error fetching session:", error);
  }
  return <>{children}</>;
}
