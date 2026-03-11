import { Request, Response } from "express";
import { db } from "../db/drizzle";
import { NewConversation } from "../db/schema/conversation";

export async function createConversation(request: Request, response: Response) {
  const { id: userId } = request.user;

  const conversation: NewConversation = {
    userId,
    title: "New Conversation",
  };

  // testing error handling
  throw new Error("Test error handling");
}
