import {
  pgTable,
  uuid,
  text,
  jsonb,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { conversations } from "./conversation";
import { pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm/relations";

export const messageRoleEnum = pgEnum("message_role", ["user", "assistant"]);

// A single part inside a message (text, tool call, custom data, etc.)
export type MessagePart =
  | { type: "text"; text: string }
  | {
      type: `tool-${string}`;
      toolCallId: string;
      state:
        | "input-streaming"
        | "input-available"
        | "output-available"
        | "error";
      input?: unknown;
      output?: unknown;
      errorText?: string;
    }
  | { type: `data-${string}`; id?: string; data: unknown };

// Metadata attached to a message (model info, token usage, latency, etc.)
export type MessageMetadata = {
  model?: string;
  finishReason?: "stop" | "tool-calls" | "length" | "error";
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  durationMs?: number;
  [key: string]: unknown; // allow custom fields
};

export const messages = pgTable(
  "messages",
  {
    // Use the AIMessageId sent from the SDK (or generate server-side)
    id: uuid("id").primaryKey(),

    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id),

    role: messageRoleEnum("role").notNull(),

    // UIMessage.parts — array of typed part objects
    parts: jsonb("parts").$type<MessagePart[]>().notNull().default([]),

    // Optional metadata (model, token usage, latency, etc.)
    metadata: jsonb("metadata").$type<MessageMetadata>(),

    // Mirrors UIMessage.createdAt — set by client/server
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("messages_conversation_id_idx").on(t.conversationId),
    index("messages_conversation_created_idx").on(
      t.conversationId,
      t.createdAt,
    ),
  ],
);


export const conversationsRelations = relations(conversations, ({ many }) => ({
  messages: many(messages),
}))

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}))
