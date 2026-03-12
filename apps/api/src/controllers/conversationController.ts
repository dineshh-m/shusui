import { Request, Response } from "express";
import { db } from "../db/drizzle";
import { conversations, NewConversation } from "../db/schema/conversation";
import { eq } from "drizzle-orm";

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
    .where(eq(conversations.userId, userId)); 

  response.status(200).json({
    message: "Conversations retrieved successfully",
    data: userConversations,
  });
}