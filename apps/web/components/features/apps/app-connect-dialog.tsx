import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import Image from "next/image";

interface AppConnectDialogProps {
  appName: string;
  appIconUrl: string;
  appLongDescription: string;
  installed: boolean;
}

export default function AppConnectDialog({
  appName,
  appIconUrl,
  appLongDescription,
  installed,
}: AppConnectDialogProps) {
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
            <Button variant="default">Connect</Button>
          )}
        </div>
      </div>
    </div>
  );
}
