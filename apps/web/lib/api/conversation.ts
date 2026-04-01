import { fetcher } from "./client";

export async function createConversation(): Promise<object> {
  const response = await fetcher("POST", "/api/conversations", {});
  if (!response.ok) {
    throw new Error("Error creating conversation");
  }
  const conversation = await response.json();
  return conversation;
}
