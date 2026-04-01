import ChatInterface from "@/components/features/chat/chat-interface";

export default async function ChatPage({ params }: { params: Promise<{ chat_id: string }> }) {
  const { chat_id } = await params;
  console.log("Chat ID:", chat_id); // Log the chat_id to verify it's being received correctly
  return <ChatInterface conversationId={chat_id} />;
}
