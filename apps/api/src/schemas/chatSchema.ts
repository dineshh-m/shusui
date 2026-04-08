import * as z from "zod";

export const chatSchema = z.object({
  message: z.string(),
  metadata: z.object({
    conversationId: z.string(),
  }),
});

export type ChatRequestBody = z.infer<typeof chatSchema>;