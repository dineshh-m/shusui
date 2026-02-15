"use client";

import ChatInput from "@/components/features/chat/chat-input";
import ChatMessages from "@/components/features/chat/chat-messages";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef } from "react";
import "streamdown/styles.css";

export default function Home() {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { messages, status, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: "http://localhost:5000/api/chat",
      credentials: "include",
    }),
    experimental_throttle: 300, // Adjust the throttle time as needed (in milliseconds)
  });

  const handleChat = (message: string) => {
    sendMessage({ parts: [{ type: "text", text: message }] });
  };

  useEffect(() => {
    if (!scrollAreaRef.current) return;

    const viewport = scrollAreaRef.current.querySelector(
      "[data-radix-scroll-area-viewport]",
    ) as HTMLElement | null;

    if (viewport) {
      viewport.scrollTo({
        top: viewport.scrollHeight, // Add some extra space to ensure the last message is fully visible
        behavior: "smooth",
      });
    }
  }, [messages]);

  // useEffect(() => {
  //   bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  // }, [messages]);

  return (
    <div className="flex-1 flex flex-col h-full w-full max-h-screen">
      <ScrollArea
        ref={scrollAreaRef}
        className="flex-1 overflow-y-auto py-6 px-4 "
      >
        <div className="max-w-3xl mx-auto">
          <ChatMessages
            messages={messages}
            isStreaming={status === "streaming"}
          />
          <div className="h-8 bg-lime-300" ref={bottomRef} />
        </div>
      </ScrollArea>
      <div className="h-36 max-w-3xl w-full mx-auto">
        <ChatInput handleChat={handleChat} />
      </div>
    </div>
  );
}
