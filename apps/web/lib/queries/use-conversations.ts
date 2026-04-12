import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createConversation, getAllConversations, getConversationMessages } from "../api/conversation";

export const conversationsKey = {
  all: ["conversations"] as const,
};

export function useCreateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createConversation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: conversationsKey.all });
    }
  });
}

export function useConversations() {
  return useQuery({
    queryKey: conversationsKey.all,
    queryFn: getAllConversations
  })
}

export function useConversationMessages(conversationId: string) {
  return useQuery({
    queryKey: [...conversationsKey.all, conversationId, "messages"] as const,
    queryFn: () => getConversationMessages(conversationId),
    enabled: !!conversationId, // Only run the query if conversationId is provided
  })
}
