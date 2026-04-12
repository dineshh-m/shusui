import { ScrollArea } from "@/components/ui/scroll-area";
import { useApps } from "@/lib/queries/use-apps";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useMemo } from "react";
import AppConnectDialog from "./app-connect-dialog";
import AppCard from "./app-card";

interface AppsListProps {
  filter?: "installed" | "marketplace";
  search?: string;
}

function AppsListSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="py-4">
          <CardContent className="flex gap-2 items-start">
            <Skeleton className="w-8 h-8 rounded" />
            <div className="flex-1">
              <div className="flex gap-2 items-center mb-1">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-3 w-full mt-2" />
              <Skeleton className="h-3 w-3/4 mt-1" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AppsList({ filter, search }: AppsListProps) {
  const { data: appsList, isPending, error, refetch } = useApps();

  const filteredApps = useMemo(() => {
    if (!appsList) return [];
    let result = appsList;
    if (filter === "installed") result = result.filter((app) => app.installed);
    if (filter === "marketplace")
      result = result.filter((app) => !app.installed);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (app) =>
          app.name.toLowerCase().includes(q) ||
          app.description.toLowerCase().includes(q),
      );
    }
    return result;
  }, [appsList, filter, search]);

  if (isPending) {
    return <AppsListSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
        <p className="text-sm">Failed to load apps.</p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  if (filteredApps.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        <p className="text-sm">No apps found.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-14rem)] pr-8">
      <div className="grid grid-cols-3 gap-6">
        {filteredApps.map((app) => (
          <Dialog key={app.id}>
            <DialogTrigger asChild>
              <AppCard app={app} />
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Connect {app.name}</DialogTitle>
                <DialogDescription>
                  Connect your account to {app.name} to get started.
                </DialogDescription>
              </DialogHeader>
              <AppConnectDialog app={app} />
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </ScrollArea>
  );
}
