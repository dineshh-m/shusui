import { Request, Response } from "express";
import { db } from "../db/drizzle";
import { conversations, NewConversation } from "../db/schema/conversation";
import { and, asc, desc, eq } from "drizzle-orm";
import { messages } from "../db/schema/message";

export async function createConversation(request: Request, response: Response) {
  const { id: userId } = request.user;

  const newConversation: NewConversation = {
    userId,
    title: "New Conversation",
  };

  const createdConversation = await db
    .insert(conversations)
    .values(newConversation)
    .returning();

  // // testing error handling
  // throw new Error("Test error handling");
  response.status(201).json({
    message: "Conversation created successfully",
    data: createdConversation[0],
  });
}

export async function getConversations(request: Request, response: Response) {
  const { id: userId } = request.user;

  const userConversations = await db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.updatedAt));

  const conversationResponse = userConversations.map((conversation) => ({
    id: conversation.id,
    title: conversation.title,
    updatedAt: conversation.updatedAt,
  }));

  response.status(200).json({ data: conversationResponse });
}

export async function getConversationMessages(
  request: Request,
  response: Response,
) {
  const { id: userId } = request.user;
  const { conversationId } = request.params;

  // Validate that the conversation belongs to the user
  const conversation = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, conversationId),
        eq(conversations.userId, userId),
      ),
    )
    .limit(1);

  if (conversation.length === 0) {
    return response.status(404).json({ message: "Conversation not found" });
  }

  const conversationMessages = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));

  const formattedMessages = conversationMessages.map((message) => ({
    id: message.id,
    role: message.role,
    parts: message.parts,
    metadata: message.metadata,
    createdAt: message.createdAt,
  })); 

  response.status(200).json({ data: formattedMessages });
}
