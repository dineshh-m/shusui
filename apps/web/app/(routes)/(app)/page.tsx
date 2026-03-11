"use client";

import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputMessage,
  PromptInputProvider,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Spinner } from "@/components/ui/spinner";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { MessageSquare } from "lucide-react";
import { useState } from "react";
import "streamdown/styles.css"; // To enable streamdown

export default function Home() {
  const [input, setInput] = useState("");
  const { messages, status, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: "http://localhost:5000/api/chat",
      credentials: "include",
      prepareSendMessagesRequest({ messages, id }) {
        return {
          body: {
            message: messages[messages.length - 1],
            id,
          },
        };
      },
    }),
    experimental_throttle: 300, // Adjust the throttle time as needed (in milliseconds)
  });

  const handleSubmit = (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);
    if (!(hasText || hasAttachments)) {
      return;
    }
    sendMessage({ text: message.text });
    setInput("");
  };

  // useEffect(() => {
  //   if (!scrollAreaRef.current) return;

  //   const viewport = scrollAreaRef.current.querySelector(
  //     "[data-radix-scroll-area-viewport]",
  //   ) as HTMLElement | null;

  //   if (viewport) {
  //     viewport.scrollTo({
  //       top: viewport.scrollHeight, // Add some extra space to ensure the last message is fully visible
  //       behavior: "smooth",
  //     });
  //   }
  // }, [messages]);

  // useEffect(() => {
  //   bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  // }, [messages]);

  console.log(messages);

  return (
    <PromptInputProvider>
      <div className="py-6 relative size-full h-screen">
        <div className="flex flex-col h-full">
          <Conversation>
            <ConversationContent className="max-w-3xl mx-auto text-base">
              {messages.length === 0 ? (
                <ConversationEmptyState
                  icon={<MessageSquare className="size-12" />}
                  title="Start a conversation"
                  description="Type a message below to begin chatting"
                />
              ) : (
                messages.map((message) => (
                  <Message from={message.role} key={message.id}>
                    <MessageContent>
                      {message.parts.map((part, i) => {
                        switch (part.type) {
                          case "text": // we don't use any reasoning or tool calls in this example
                            return (
                              <MessageResponse key={`${message.id}-${i}`}>
                                {part.text}
                              </MessageResponse>
                            );
                          default:
                            return null;
                        }
                      })}
                    </MessageContent>
                  </Message>
                ))
              )}
              {(status === "submitted" || status === "streaming") && (
                <div>{status === "submitted" && <Spinner />}</div>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
          <PromptInput
            onSubmit={handleSubmit}
            className="mt-4 w-full max-w-3xl mx-auto relative"
          >
            <PromptInputTextarea
              value={input}
              placeholder="Ask anything..."
              onChange={(e) => setInput(e.currentTarget.value)}
              className="pr-12 h-20"
            />
            <PromptInputSubmit
              status={status === "streaming" ? "streaming" : "ready"}
              disabled={!input.trim()}
              className="absolute bottom-1 right-1"
            />
          </PromptInput>
        </div>
      </div>
    </PromptInputProvider>
  );
}
