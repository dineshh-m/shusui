import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import { App } from "@shusui/shared-types";
import Image from "next/image";
import { toast } from "sonner";

interface AppConnectDialogProps {
  app: App;
}

export default function AppConnectDialog({ app }: AppConnectDialogProps) {
  const {
    name: appName,
    iconURL: appIconUrl,
    description: appLongDescription,
    providerId,
    installed,
  } = app;

  const handleConnect = async () => {
    try {
      await authClient.linkSocial({
        provider: providerId,
        callbackURL: `${process.env.NEXT_PUBLIC_APP_URL}/apps?connected=success&app_name=${appName}`,
      });
    } catch (error) {
      console.error("Error connecting app:", error);
      toast.error("Failed to connect the app. Please try again.");
    }
  };
  return (
    <div>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <Image
            src={appIconUrl}
            alt={`${appName} icon`}
            width={48}
            height={48}
            className="rounded"
          />
          <h2 className="text-xl font-semibold">{appName}</h2>
        </div>
        <p className="text-sm text-muted-foreground">{appLongDescription}</p>
        <div className="mt-6 flex justify-end gap-4">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          {installed ? (
            <Button variant="destructive">Disconnect</Button>
          ) : (
            <Button variant="default" onClick={handleConnect}>
              Connect
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
