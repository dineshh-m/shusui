"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchIcon } from "lucide-react";
import AppsList from "./apps-list";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

export default function AppsTab() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const connected = searchParams.get("connected");
    const appName = searchParams.get("app_name");

    if (connected === "success" && appName) {
      // Show a success toast notification
      toast.success(`Successfully connected to ${appName}!`, {
        duration: 5000,
        position: "top-center",
        closeButton: true,
        style: {
          "--normal-bg":
            "light-dark(var(--color-green-500), var(--color-green-900))",
          "--normal-text": "var(--color-white)",
          "--normal-border":
            "light-dark(var(--color-green-600), var(--color-green-800))",
        } as React.CSSProperties,
      });
    }
  }, [searchParams]);

  const [search, setSearch] = useState("");

  return (
    <div>
      <Tabs defaultValue="all" className="w-full flex flex-col gap-8">
        <div className="flex justify-between items-center">
          <TabsList variant="line">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="installed">Installed</TabsTrigger>
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
          </TabsList>
          <InputGroup className="max-w-xs">
            <InputGroupInput
              placeholder="Search Apps..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>
        </div>
        <TabsContent value="all">
          <AppsList search={search} />
        </TabsContent>
        <TabsContent value="installed">
          <AppsList filter="installed" search={search} />
        </TabsContent>
        <TabsContent value="marketplace">
          <AppsList filter="marketplace" search={search} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
