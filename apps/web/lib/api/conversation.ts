import { Conversation } from "@shusui/shared-types";
import { fetcher } from "./client";
import { SuccessResponse } from "@/types/response";

export async function createConversation(): Promise<object> {
  const response = await fetcher("POST", "/api/conversations", {});
  if (!response.ok) {
    throw new Error("Error creating conversation");
  }
  const conversation = await response.json();
  return conversation;
}

export async function getAllConversations(): Promise<
  SuccessResponse<Conversation[]>
> {
  const response = await fetcher("GET", "/api/conversations", {});
  if (!response.ok) {
    throw new Error("Error fetching conversations");
  }
  const conversations = await response.json();
  return conversations;
}

export async function getConversationById(id: string): Promise<object> {
  const response = await fetcher("GET", `/api/conversations/${id}`, {});
  if (!response.ok) {
    throw new Error("Error fetching conversation");
  }
  const conversation = await response.json();
  return conversation;
}

export async function getConversationMessages(id: string): Promise<object> {
  const response = await fetcher("GET", `/api/conversations/${id}/messages`, {});
  if (!response.ok) {
    throw new Error("Error fetching conversation messages");
  }
  const messages = await response.json();
  return messages;
}