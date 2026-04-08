import { asc, eq } from "drizzle-orm";
import { UIMessage } from "ai";
import { uuidv7 } from "uuidv7";
import { db } from "../db/drizzle";
import { messages, MessagePart, MessageMetadata } from "../db/schema/message";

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
