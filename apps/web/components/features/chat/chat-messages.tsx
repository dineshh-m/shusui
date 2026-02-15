"use client";
import { UIMessage } from "@ai-sdk/react";
import ChatMessage from "./chat-message";

export interface Message {
  id: string;
  text: string;
  sender: "human" | "assistant";
  timestamp: Date;
}

const messages: Message[] = [
  {
    id: "1",
    text: "What does this mx-auto, ml-auto for? how do they behave and where to use them",
    sender: "human",
    timestamp: new Date(),
  },
  {
    id: "2",
    text: '`mx-auto` and `ml-auto` are **Tailwind CSS** utility classes (they also exist in Bootstrap with the same names and similar behavior, but the syntax and context you wrote strongly suggests Tailwind).\n\n### 1. `mx-auto`\n- **What it does**: Applies `margin-left: auto` **and** `margin-right: auto`.\n- **How it behaves**:\n  - On **block-level elements** (default display: block, or elements with a fixed width like `w-full`, `max-w-lg`, etc.):\n    - It horizontally centers the element inside its parent.\n    - This works because when both left and right margins are `auto`, the browser evenly distributes the available horizontal space.\n  - On **flex or grid children**:\n    - In a flex row container, if the item is **not** set to grow (`flex-grow`), `mx-auto` will center that item horizontally (the auto margins consume the available space on both sides).\n    - If there are multiple items, it can help center a group or a single item.\n- **Common places to use it**:\n  - Centering a container inside the page:\n\n    ```html\n    <div class="max-w-4xl mx-auto px-4">\n      <!-- Your centered content -->\n    </div>\n    ```\n\n  - Centering a card, modal, or form in the middle of the screen.\n  - Centering an image or button that is block-level.\n\n### 2. `ml-auto`\n- **What it does**: Applies **only** `margin-left: auto` (no effect on right margin).\n- **How it behaves**:\n  - On **block-level elements**: Usually has little visible effect unless the element is in a context where left margin can expand (rarely used on pure blocks).\n  - On **flex row containers** (the most common use case):\n    - It pushes the element as far to the **right** as possible.\n    - The `auto` left margin consumes all available space to its left, effectively right-aligning the item.\n    - All sibling items before it stay on the left, and this item (and anything after it) moves right.\n  - On **flex column**: It would push the item downward (vertical alignment), but this is less common.\n- **Common places to use it**:\n  - Pushing navigation links, buttons, or a logo to the right in a header/navbar:\n\n    ```html\n    <nav class="flex items-center justify-between">\n      <div class="flex items-center space-x-8">\n        <!-- Left links -->\n        <a href="/">Home</a>\n        <a href="/about">About</a>\n      </div>\n\n      <div class="ml-auto flex items-center space-x-4">\n        <!-- Right-aligned items -->\n        <button>Login</button>\n        <button>Sign up</button>\n      </div>\n    </nav>\n    ```\n\n  - Right-aligning a "Close" button in a modal header.\n  - Creating space between left-aligned and right-aligned groups in a toolbar or footer.\n\n### Key Differences & Tips\n| Class     | Margins Affected          | Primary Effect                          | Best Context                     |\n|-----------|---------------------------|-----------------------------------------|----------------------------------|\n| `mx-auto` | left + right = auto       | Horizontal centering                    | Block elements, centered containers |\n| `ml-auto` | only left = auto          | Push item to the right (in flex row)    | Flex layouts needing right alignment |\n| `mr-auto` | only right = auto         | Push item to the left (in flex row)     | Less common, but symmetric to ml-auto |\n\n- Use `justify-*` classes (like `justify-center`, `justify-end`) when you can — they are often cleaner for flex/grid alignment.\n- `ml-auto` / `mr-auto` shine when you need to mix left-aligned and right-aligned items in the same flex container without extra wrapper divs.\n- These classes have no effect if the parent doesn\'t have available horizontal space (e.g., if the child is `w-full` or the flex items are set to grow fully).\n\nIf you\'re using plain CSS instead of Tailwind/Bootstrap, the equivalent would be writing `margin: 0 auto;` for centering or `margin-left: auto;` for right-pushing in flex contexts.',
    sender: "assistant",
    timestamp: new Date(),
  },
];

interface ChatMessageProps {
  messages: UIMessage[];
  isStreaming: boolean;
}

export default function ChatMessages({ messages, isStreaming }: ChatMessageProps) {
  return (
    // <div className="bg-blue-400 min-h-[700px] overflow-y-auto">
    <>
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} isStreaming={isStreaming} />
      ))}
    </>
    // </div>
  );
}
