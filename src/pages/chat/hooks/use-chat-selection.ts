import { useState, useCallback } from 'react';

// ----------------------------------------------------------------------

export function useChatSelection() {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

  const handleBack = useCallback(() => {
    setSelectedConversationId(null);
  }, []);

  return {
    selectedConversationId,
    setSelectedConversationId,
    handleBack,
  };
}
