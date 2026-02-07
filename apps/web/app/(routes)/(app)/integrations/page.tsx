import AppsTab from "@/components/features/apps/apps-tab";

export default function IntegrationsPage() {
  return (
    <div className="w-full lg:max-w-7xl mx-auto">
      <div className="md:h-24 flex md:items-end shrink-0 pl-4">
        <div>
          <h2 className="text-3xl font-semibold mb-2">Apps</h2>
          <p className="text-muted-foreground text-sm">
            Connect Shusui to your favorite apps and services.
          </p>
        </div>
      </div>
      <div className="pl-4 mt-8">
        <AppsTab />
      </div>
    </div>
  );
}
