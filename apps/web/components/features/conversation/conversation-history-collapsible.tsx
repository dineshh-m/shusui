import { ScrollArea } from "@/components/ui/scroll-area";
import {
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { useConversations } from "@/lib/queries/use-conversations";
import { useConversationStore } from "@/lib/stores/use-conversation-store";
import Link from "next/link";

export default function ConversationHistoryCollapsible() {
  const { data, isLoading, isError } = useConversations();
  const currentConversation = useConversationStore(
    (state) => state.currentConversation,
  );

  if (isLoading) {
    return (
      <div className="text-muted-foreground text-xs flex justify-center items-center">
        Loading...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-muted-foreground text-xs flex justify-center items-center">
        Error loading conversation history.
      </div>
    );
  }

  const conversations = data?.data || [];

  return (
    <div className="mt-2">
      {conversations && conversations.length > 0 ? (
        <SidebarMenuSub className="mx-0 border-l-0 px-1">
          <ScrollArea className="h-140">
            {conversations.map((conversation) => (
              <SidebarMenuSubItem key={conversation.id}>
                <SidebarMenuSubButton
                  isActive={currentConversation?.id === conversation.id}
                  asChild
                  className="h-8 px-2 text-xs"
                >
                  <Link href={`/chat/${conversation.id}`}>
                    <span className="truncate">{conversation.title}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </ScrollArea>
        </SidebarMenuSub>
      ) : (
        <div className="text-muted-foreground text-xs px-2 py-4 text-center">
          No conversations found.
        </div>
      )}
    </div>
  );
}
