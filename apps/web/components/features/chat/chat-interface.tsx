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
import { ToolActivity } from "@/components/ai-elements/tool-activity";
import {
  PromptInput,
  PromptInputMessage,
  PromptInputProvider,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Spinner } from "@/components/ui/spinner";
import {
  conversationsKey,
  useConversationMessages,
  useCreateConversation,
} from "@/lib/queries/use-conversations";
import { useConversationStore } from "@/lib/stores/use-conversation-store";
import { useQueryClient } from "@tanstack/react-query";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, UIMessage } from "ai";
import { Lightbulb, MessageSquare, Sparkles, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "streamdown/styles.css"; // To enable streamdown

const suggestions = [
  {
    icon: <Lightbulb className="size-4" />,
    text: "Summarize my recent Jira tickets",
  },
  { icon: <Zap className="size-4" />, text: "What are my open pull requests?" },
  {
    icon: <Sparkles className="size-4" />,
    text: "Help me draft a standup update",
  },
];

interface ChatInterfaceProps {
  conversationId?: string; // Pass the conversation ID as a prop
}

export default function ChatInterface({ conversationId }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const queryClient = useQueryClient();
  const { messages, status, sendMessage, setMessages } = useChat({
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
    experimental_throttle: 300,
    onFinish: () => {
      queryClient.invalidateQueries({ queryKey: conversationsKey.all });
    },
  });
  console.log("Messages in ChatInterface:", messages);
  const currentConversation = useConversationStore(
    (state) => state.currentConversation,
  );
  const setCurrentConversation = useConversationStore(
    (state) => state.setCurrentConversation,
  );
  const createConversation = useCreateConversation();

  // Sync conversationId prop to store
  useEffect(() => {
    if (conversationId) {
      setCurrentConversation({ id: conversationId });
    } else {
      setCurrentConversation(null);
    }
  }, [conversationId, setCurrentConversation]);

  // Fetch and load message history when conversationId is provided
  const { data: conversationMessages, isLoading: isLoadingHistory } =
    useConversationMessages(conversationId || "");
  const historyLoadedRef = useRef<string | null>(null);

  useEffect(() => {
    if (
      conversationId &&
      conversationMessages &&
      historyLoadedRef.current !== conversationId
    ) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const history = (conversationMessages as any)?.data as
        | UIMessage[]
        | undefined;
      if (history && history.length > 0) {
        setMessages(history);
        historyLoadedRef.current = conversationId;
      }
    }
  }, [conversationId, conversationMessages, setMessages]);

  const handleSubmit = async (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);
    if (!(hasText || hasAttachments)) {
      return;
    }
    if (!currentConversation) {
      const conversation = await createConversation.mutateAsync();
      // @ts-expect-error - we know the conversation object has an id, but the type is currently just object
      const newConversationId = conversation.data.id;
      setCurrentConversation({ id: newConversationId });
      window.history.pushState({}, "", `/chat/${newConversationId}`);
      sendMessage({
        text: message.text,
        metadata: { conversationId: newConversationId },
      });
      setInput("");
      return;
    }
    sendMessage({
      text: message.text,
      metadata: { conversationId: currentConversation?.id },
    });
    setInput("");
  };

  const isExistingConversation = Boolean(conversationId);

  return (
    <PromptInputProvider>
      <div className="py-6 relative size-full h-screen">
        <div className="flex flex-col h-full">
          <Conversation>
            <ConversationContent className="max-w-3xl mx-auto text-base">
              {isLoadingHistory && isExistingConversation ? (
                <div className="flex size-full items-center justify-center">
                  <Spinner className="size-6" />
                </div>
              ) : messages.length === 0 && !isExistingConversation ? (
                <ConversationEmptyState className="gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <Sparkles className="size-10 text-muted-foreground" />
                    <h2 className="text-xl font-semibold">
                      How can I help you today?
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Ask me anything or pick a suggestion below
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {suggestions.map((s) => (
                      <button
                        key={s.text}
                        type="button"
                        onClick={() => setInput(s.text)}
                        className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-muted transition-colors"
                      >
                        {s.icon}
                        {s.text}
                      </button>
                    ))}
                  </div>
                </ConversationEmptyState>
              ) : messages.length === 0 ? (
                <ConversationEmptyState
                  icon={<MessageSquare className="size-12" />}
                  title="No messages yet"
                  description="Start typing to continue this conversation"
                />
              ) : (
                messages.map((message) => (
                  <Message from={message.role} key={message.id}>
                    <MessageContent>
                      {message.parts.map((part, i) => {
                        if (part.type === "text") {
                          return (
                            <MessageResponse key={`${message.id}-${i}`}>
                              {part.text}
                            </MessageResponse>
                          );
                        }
                        if (
                          // "toolName" in part &&
                          part.type.startsWith("tool-") &&
                          "state" in part
                        ) {
                          return (
                            <ToolActivity
                              key={`${message.id}-${i}`}
                              toolName={part.type.replace("tool-", "")}
                              state={part.state as string}
                            />
                          );
                        }
                        return null;
                      })}
                    </MessageContent>
                  </Message>
                ))
              )}
              {(status === "submitted" || status === "streaming") && (
                <div>
                  {status === "submitted" && (
                    <Shimmer duration={1}>Thinking</Shimmer>
                  )}
                </div>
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
              className="pr-12 min-h-20"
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
