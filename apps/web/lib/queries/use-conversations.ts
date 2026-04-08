import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createConversation, getAllConversations } from "../api/conversation";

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
