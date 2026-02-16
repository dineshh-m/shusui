import { Request, Response } from "express";
// import { streamCompletion } from "../lib/llm";
import { streamText } from "ai";
import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { huggingface } from "@ai-sdk/huggingface";

// export async function chat(req: Request, res: Response) {
//   const { messages } = req.body;

//   try {
//     const stream = await streamCompletion(messages);

//     res.setHeader("Content-Type", "text/event-stream");
//     res.setHeader("Cache-Control", "no-cache");
//     res.setHeader("Connection", "keep-alive");

//     for await (const chunk of stream.textStream) {
//       res.write(`data: ${chunk}\n\n`);
//     }
//   } catch (error) {
//     console.error("Error in chat controller:", error);
//     res
//       .status(500)
//       .json({ error: "An error occurred while processing the chat." });
//   } finally {
//     // Close the connection after the stream is done or if an error occurs
//     res.end();
//   }
// }

export async function chat(req: Request, res: Response) {
  console.log("Received chat request with body:", req.body);
  const { messages } = req.body;

  // Get the last message
  const lastMessage = messages[messages.length - 1];
  const messageText =
    lastMessage.parts.find((part: any) => part.type === "text")?.text || "";

  // Stream the response from the LLM
  const result = streamText({
    // model: google("gemini-2.0-flash-lite"),
    // model: groq("llama-3.1-8b-instant"),
    // model: groq("qwen/qwen3-32b"),
    // model: groq("llama-3.3-70b-versatile"),
    model: huggingface("deepseek-ai/DeepSeek-V3-0324"),
    messages: [
      {
        role: "system",
        content:
          "You are a helpful assistant for answering questions from their apps user have connected to you. Answer the question as best as you can.",
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: messageText,
          },
        ],
      },
    ],
  });

  result.pipeUIMessageStreamToResponse(res);
}
