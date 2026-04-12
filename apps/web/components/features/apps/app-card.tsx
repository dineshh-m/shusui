import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { App } from "@shusui/shared-types";
import Image from "next/image";

export default function AppCard({
  app,
  ref,
  ...props
}: { app: App } & React.ComponentPropsWithRef<"div">) {
  return (
    <Card
      ref={ref}
      className="hover:cursor-pointer py-4 hover:bg-accent/60"
      {...props}
    >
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
