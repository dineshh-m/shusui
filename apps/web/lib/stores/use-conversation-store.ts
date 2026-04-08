import { create } from "zustand";

export interface Conversation {
  id: string;
}

interface ConversationStore {
  currentConversation: Conversation | null;
  setCurrentConversation: (conversation: Conversation | null) => void;
}

export const useConversationStore = create<ConversationStore>((set) => ({
  currentConversation: null,
  setCurrentConversation: (conversation) =>
    set({ currentConversation: conversation }),
}));
