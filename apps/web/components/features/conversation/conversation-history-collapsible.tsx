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
    <div className="border-t">
      {/* Conversation history items would go here */}
      {conversations && conversations.length > 0 ? (
        <SidebarMenuSub className="my-4">
          <ScrollArea className="h-140 pr-3">
            {conversations.map((conversation) => (
              <SidebarMenuSubItem key={conversation.id}>
                <SidebarMenuSubButton
                  isActive={currentConversation?.id === conversation.id}
                  asChild
                >
                  <Link href={`/chat/${conversation.id}`}>
                    {conversation.title}
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </ScrollArea>
        </SidebarMenuSub>
      ) : (
        <div>No conversations found.</div>
      )}
    </div>
  );
}
