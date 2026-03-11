import ca from "zod/v4/locales/ca.js";
import { db } from "../db/drizzle";
import { conversations, NewConversation } from "../db/schema/conversation";

export async function createConversation(conversation: NewConversation) {
  try {
    const newConversation = await db
      .insert(conversations)
      .values(conversation)
      .returning();
    return newConversation;
  } catch (error) {
    console.error("Error creating conversation:", error);
    throw new Error("Failed to create conversation");
  }
}
