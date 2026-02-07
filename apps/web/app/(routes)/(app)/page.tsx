import ChatInput from "@/components/features/chat/chat-input";
import ChatMessages from "@/components/features/chat/chat-messages";
import { ScrollArea } from "@/components/ui/scroll-area";

export default async function Home() {
  return (
    <div className="flex-1 flex flex-col h-full w-full max-h-screen">
      <ScrollArea className="flex-1 overflow-y-auto py-6 px-4 ">
        <div className="max-w-3xl mx-auto">
          <ChatMessages />
        </div>
      </ScrollArea>
      <div className="h-36 max-w-3xl w-full mx-auto">
        <ChatInput />
      </div>
    </div>
  );
}
