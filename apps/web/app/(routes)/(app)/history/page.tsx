import { MessageSquare, WindArrowDown } from "lucide-react";

export default function HistoryPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <MessageSquare size={48} className="text-muted-foreground" />
      <h2 className="text-lg font-semibold">No conversations yet</h2>
      <p className="text-sm text-muted-foreground">
        Your conversations will appear here once you start chatting.
      </p>
      <WindArrowDown size={20} className="text-muted-foreground" />
    </div>
  );
}
