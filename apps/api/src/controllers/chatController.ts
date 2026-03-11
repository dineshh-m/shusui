import { Request, Response } from "express";
import {
  convertToModelMessages,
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

export async function chat(req: Request, res: Response) {
  const { message } = req.body;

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

  const modelMessages = [
    { role: "system", content: getChatSystemPrompt() } as SystemModelMessage,
    ...(await convertToModelMessages([message] as UIMessage[])),
  ];

  // Stream the response from the LLM
  const result = streamText({
    // model: huggingface("Qwen/Qwen3.5-397B-A17B"),
    // model: google("gemini-2.0-flash-lite"),
    // model: google("gemini-2.0-flash"),
    // model: groq("meta-llama/llama-4-scout-17b-16e-instruct"),
    model: groq("moonshotai/kimi-k2-instruct-0905"),
    tools,
    experimental_context: {
      userAccessTokens,
    },
    stopWhen: stepCountIs(5),
    messages: modelMessages,
  });

  result.pipeUIMessageStreamToResponse(res, {
    onFinish({ responseMessage }) {
      // console.log("Final messages: ", messages);
      // messages.forEach((msg) => {
      //   console.log("Message: ", msg.parts);
      //   console.log("-------------------");
      // });
      console.log("Response message: ", responseMessage);
    },
  });

  // const steps = await result.steps;

  // console.log("Steps length: ", steps.length);
  // for (const step of steps) {
  //   console.log("Step:", step.content);
  //   console.log("-------------------");
  // }
}
