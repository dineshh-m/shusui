import ChatInterface from "@/components/features/chat/chat-interface";

export default async function ChatPage({ params }: { params: Promise<{ chat_id: string }> }) {
  const { chat_id } = await params;
  return <ChatInterface conversationId={chat_id} />;
}
