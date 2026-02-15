import { type Message } from "./chat-messages";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus as dark } from "react-syntax-highlighter/dist/esm/styles/prism"; // Choose any theme
import type { UIMessage } from "@ai-sdk/react";
import { PropsWithChildren } from "react";
import { Streamdown } from "streamdown";

interface ChatMessageProps {
  message: UIMessage;
  isStreaming: boolean;
}

export default function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  return (
    <div
      key={message.id}
      className={`mb-4 flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
    >
      {message.role === "user" ? (
        <HumanMessage>
          {message.parts.find((part) => part.type === "text")?.text || ""}
          {/* // .map((part) => (part.type === "text" ? part.text : ""))
            // .join("")} */}
        </HumanMessage>
      ) : (
        <AssistantMessage
          isStreaming={isStreaming}
          content={
            message.parts.find((part) => part.type === "text")?.text || ""
          }
          // .map((part) => (part.type === "text" ? part.text : ""))
          // .join("")}
        ></AssistantMessage>
      )}
    </div>
  );
}

function HumanMessage({ children }: PropsWithChildren) {
  return (
    <div className="mb-4 flex justify-end">
      <div className="p-4 rounded-lg bg-secondary text-white">
        <p className="">{children}</p>
      </div>
    </div>
  );
}


interface AssistantMessageProps {
  content: string;
  isStreaming: boolean;
}
function AssistantMessage({ content, isStreaming }: AssistantMessageProps) {
  return (
    <div className="mb-4 flex justify-start">
      <div className="p-4 rounded-lg bg-background text-foreground prose prose-base max-w-none dark:prose-invert">
        {/* <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown> */}
        <Streamdown isAnimating={isStreaming} parseIncompleteMarkdown>{content}</Streamdown>
      </div>
    </div>
  );
}
