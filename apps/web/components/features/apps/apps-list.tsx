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
import AppConnectDialog from "./app-connect-dialog";
import AppCard from "./app-card";

export default function AppsList() {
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
              <AppConnectDialog app={app} />
            </DialogContent>
          </Dialog>
        ))}
      </div>
    </ScrollArea>
  );
}
