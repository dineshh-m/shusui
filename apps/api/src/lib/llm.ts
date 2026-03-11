import { google } from "@ai-sdk/google";
import { ModelMessage, streamText } from "ai";

export async function streamCompletion(messagesHistory: ModelMessage[]) {
  const messages: ModelMessage[] = [
    {
      role: "system",
      content:
        "You are a helpful assistant. Answer the user's question to the best of your ability.",
    },
    ...messagesHistory,
  ];
  const result = streamText({
    model: google("gemini-2.5-flash"),
    messages: messages,
  });

  return result;
}
