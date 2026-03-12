import * as z from "zod";

export const createConversationSchema = z.object({
  title: z.string().optional(),
})

export type CreateConversationBody = z.infer<typeof createConversationSchema>;