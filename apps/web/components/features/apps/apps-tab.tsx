"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApps } from "@/lib/queries/use-apps";
import { App } from "@shusui/shared-types";
import { SearchIcon } from "lucide-react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import App from "next/app";
import AppConnectDialog from "./app-connect-dialog";

export default function AppsTab() {
  return (
    <div className="mr-28">
      <Tabs defaultValue="all" className="w-full flex flex-col gap-8">
        <div className="flex justify-between items-center">
          <TabsList variant="line">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="installed">Installed</TabsTrigger>
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
          </TabsList>
          <InputGroup className="max-w-xs">
            <InputGroupInput placeholder="Search Apps..." />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>
        </div>
        <TabsContent value="all">
          <AppsList />
        </TabsContent>
        <TabsContent value="installed">
          <AppsList />
        </TabsContent>
        <TabsContent value="marketplace">
          <AppsList />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AppsList() {
  const { data: appsList, isPending, error } = useApps();

  if (isPending) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error loading apps.</div>;
  }

  return (
    <ScrollArea className="h-150 pr-8">
      <div className="grid grid-cols-3 gap-6">
        {appsList.map((app) => (
          // <AppCard key={app.id} app={app} />
          <Dialog key={app.id}>
            <DialogTrigger>
              <AppCard key={app.id} app={app} />
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Connect {app.name}</DialogTitle>
                <DialogDescription>
                  Connect your account to {app.name} to get started.
                </DialogDescription>
              </DialogHeader>
              <AppConnectDialog
                appName={app.name}
                appIconUrl={app.iconURL}
                appLongDescription={app.description}
                installed={app.installed}
              />
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </ScrollArea>
  );
}

function AppCard({ app }: { app: App }) {
  return (
    <Card key={app.id} className="hover:cursor-pointer py-4 hover:bg-accent/60">
      <CardContent className="flex gap-2 items-start justify-start">
        <div className="w-8 h-8 flex items-center justify-center rounded">
          <Image src={app.iconURL} alt={app.name} width={32} height={32} />
        </div>
        <div>
          <div className="flex gap-2 items-center mb-1">
            <h3 className="text-base font-medium">{app.name}</h3>
            {app.installed ? (
              <Badge className="bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">
                Installed
              </Badge>
            ) : (
              <Badge className="bg-primary/20 text-primary/80 dark:bg-primary/20 dark:text-primary/80">
                Marketplace
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground text-left">
            {app.description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
