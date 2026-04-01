import { useMutation } from "@tanstack/react-query";
import { createConversation } from "../api/conversation";

export function useCreateConversation() {
  return useMutation({
    mutationFn: createConversation,
  });
}
