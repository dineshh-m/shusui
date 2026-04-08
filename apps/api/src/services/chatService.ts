import { asc, eq } from "drizzle-orm";
import { UIMessage, generateText } from "ai";
import { uuidv7 } from "uuidv7";
import { groq } from "@ai-sdk/groq";
import { db } from "../db/drizzle";
import { messages, MessagePart, MessageMetadata } from "../db/schema/message";
import { updateConversationTitle } from "./conversationService";

export async function saveMessages(
  conversationId: string,
  messagesToSave: UIMessage[],
) {
  const rows = messagesToSave.map((msg) => ({
    id: uuidv7(),
    conversationId,
    role: msg.role as "user" | "assistant",
    parts: msg.parts as MessagePart[],
    metadata: (msg.metadata as MessageMetadata) ?? null,
  }));

  await db.insert(messages).values(rows).onConflictDoNothing();
}

export async function generateConversationTitle(
  conversationId: string,
  userMessage: string,
) {
  try {
    const { text: title } = await generateText({
      model: groq("meta-llama/llama-4-scout-17b-16e-instruct"),
      system:
        "Generate a short, concise title (max 6 words) for a conversation based on the user's first message. Return ONLY the title text, nothing else. No quotes, no punctuation at the end.",
      prompt: userMessage,
    });

    await updateConversationTitle(conversationId, title.trim());
  } catch (error) {
    console.error("Failed to generate conversation title:", error);
  }
}

export async function getMessagesByConversationId(
  conversationId: string,
): Promise<UIMessage[]> {
  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));

  return rows.map((row) => ({
    id: row.id,
    role: row.role,
    parts: row.parts as UIMessage["parts"],
    createdAt: row.createdAt,
    metadata: row.metadata ?? undefined,
  }));
}
