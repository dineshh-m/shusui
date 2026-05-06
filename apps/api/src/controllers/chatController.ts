import { Request, Response } from "express";
import {
  convertToModelMessages,
  pipeUIMessageStreamToResponse,
  stepCountIs,
  streamText,
  SystemModelMessage,
  UIMessage,
} from "ai";
import { huggingface } from "@ai-sdk/huggingface";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import githubTools from "../tools/github";
import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { getChatSystemPrompt } from "../prompts/chatPrompt";
import { ChatRequestBody } from "../schemas/chatSchema";
import {
  generateConversationTitle,
  getMessagesByConversationId,
  saveMessages,
} from "../services/chatService";

export async function chat(req: Request, res: Response) {
  const { message }: { message: UIMessage } = req.body;
  const metadata = message.metadata as Record<string, unknown>;
  const conversationId = metadata.conversationId as string;

  // Fetch the access token
  const { accessToken: githubAccessToken } = await auth.api.getAccessToken({
    body: {
      providerId: "github",
    },
    headers: fromNodeHeaders(req.headers),
  });

  const userAccessTokens = {
    githubAccessToken,
  };

  const tools = {
    ...githubTools,
  };

  // Fetch previous messages from the database
  const previousMessages = await getMessagesByConversationId(conversationId);
  const isFirstMessage = previousMessages.length === 0;

  const allMessages = [...previousMessages, message];

  const modelMessages = [
    { role: "system", content: getChatSystemPrompt() } as SystemModelMessage,
    ...(await convertToModelMessages(allMessages)),
  ];

  // Stream the response from the LLM
  const result = streamText({
    // model: huggingface(
    //   "Jackrong/Qwen3.5-27B-Claude-4.6-Opus-Reasoning-Distilled",
    // ),
    // model: google("gemini-2.0-flash-lite"),
    // model: google("gemini-2.0-flash"),
    // model: google("zai-org/GLM-5.1"),
    // model: groq("meta-llama/llama-4-scout-17b-16e-instruct"),
    model: groq("openai/gpt-oss-20b"),
    tools,
    experimental_context: {
      userAccessTokens,
    },
    stopWhen: stepCountIs(50),
    messages: modelMessages,
  });

  // Strip sensitive tool output from the stream before sending to frontend.
  // Tool results may contain private data from user-connected apps (GitHub, Jira, etc.).
  const uiStream = result.toUIMessageStream({
    async onFinish({ responseMessage }) {
      try {
        await saveMessages(conversationId, [message, responseMessage]);

        if (isFirstMessage) {
          const userText = message.parts
            .filter((p) => p.type === "text")
            .map((p) => p.text)
            .join(" ");
          await generateConversationTitle(conversationId, userText);
        }
      } catch (error) {
        console.error("Failed to save messages:", error);
      }
    },
  });

  const sanitizedStream = uiStream.pipeThrough(
    new TransformStream({
      transform(chunk, controller) {
        if (chunk.type === "tool-output-available") {
          controller.enqueue({ ...chunk, output: undefined });
          return;
        }
        controller.enqueue(chunk);
      },
    }),
  );

  pipeUIMessageStreamToResponse({
    stream: sanitizedStream,
    response: res,
  });

  // const steps = await result.steps;

  // console.log("Steps length: ", steps.length);
  // for (const step of steps) {
  //   console.log("Step:", step.content);
  //   console.log("-------------------");
  // }
}
