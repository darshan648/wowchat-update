import { useMemo } from 'react';

// ----------------------------------------------------------------------

type Conversation = {
  id: string;
  updatedAt?: string;
  createdAt?: string;
  [key: string]: any;
};

type UseChatNavLogicProps = {
  conversations: Conversation[];
};

export function useChatNavLogic({ conversations }: UseChatNavLogicProps) {
  // Sort conversations by recently added (updatedAt or createdAt)
  const sortedConversations = useMemo(() => {
    if (!conversations || conversations.length === 0) {
      return [];
    }

    return [...conversations].sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return dateB - dateA; // Most recent first
    });
  }, [conversations]);

  return {
    sortedConversations,
  };
}