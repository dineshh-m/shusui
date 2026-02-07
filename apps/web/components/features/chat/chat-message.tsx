import { type Message } from "./chat-messages";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus as dark } from "react-syntax-highlighter/dist/esm/styles/prism"; // Choose any theme

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  return (
    <div
      key={message.id}
      className={`mb-4 flex ${message.sender === "human" ? "justify-end" : "justify-start"}`}
    >
      {message.sender === "human" ? (
        <HumanMessage text={message.text} />
      ) : (
        <AssistantMessage text={message.text} />
      )}
    </div>
  );
}

function HumanMessage({ text }: { text: string }) {
  return (
    <div className="mb-4 flex justify-end">
      <div className="p-4 rounded-lg bg-secondary text-white">
        <p className="">{text}</p>
      </div>
    </div>
  );
}

function AssistantMessage({ text }: { text: string }) {
  return (
    <div className="mb-4 flex justify-start">
      <div className="p-4 rounded-lg bg-background text-foreground prose prose-base max-w-none dark:prose-invert">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
      </div>
    </div>
  );
}
