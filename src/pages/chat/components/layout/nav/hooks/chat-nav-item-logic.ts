import { useCallback } from 'react';

import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { getNavItem } from 'src/pages/chat/utils/get-nav-item';

type Props = {
  conversation: any;
  selectedConversationId: string | null;
  onCloseMobile: () => void;
  onConversationClick?: (conversationId: string) => void;
};

export function useChatNavItemLogic({
  conversation,
  selectedConversationId,
  onCloseMobile,
  onConversationClick,
}: Props) {
  const router = useRouter();
  const theme = useTheme();
  const mdUp = useMediaQuery(theme.breakpoints.up('md'));
  const { t } = useTranslate('translation');

  const { displayName, displayText, participants, lastActivity, selectedProfileType } = getNavItem({
    currentUserId: selectedConversationId,
    conversation,
    t,
  });

  const singleParticipant = participants;

  const handleClickConversation = useCallback(async () => {
    try {
      if (!mdUp) {
        onCloseMobile();
      }
      onConversationClick?.(conversation.id);
    } catch (error) {
      console.error(error);
    }
  }, [conversation.id, mdUp, onCloseMobile, router]);

  const isUnreadInboundMessage = useCallback(
    (selectedConversation: any) => {
      if (!selectedConversation || !selectedConversation.lastMessage) return false;
      const { lastMessage, lastReadMessageId } = selectedConversation;
      return (
        lastMessage.messageType === 'INBOUND' &&
        lastReadMessageId &&
        lastMessage.status?.toLowerCase() !== 'read' &&
        lastMessage.id !== lastReadMessageId &&
        lastMessage.conversationId !== selectedConversationId
      );
    },
    [selectedConversationId]
  );

  const isUnreadInboundLiveChatMessage = useCallback(
    (selectedConversation: any) => {
      if (!selectedConversation || !selectedConversation.lastLiveChatMessage) return false;
      const { lastLiveChatMessage, lastLiveChatMessageId } = selectedConversation;
      return (
        lastLiveChatMessage?.messageType === 'INBOUND' &&
        lastLiveChatMessageId &&
        lastLiveChatMessage.conversationId !== selectedConversationId
      );
    },
    [selectedConversationId]
  );

  const hasUnreadMessages =
    isUnreadInboundMessage(conversation) ||
    isUnreadInboundLiveChatMessage(conversation) ||
    conversation.unreadCount > 0;

  return {
    theme,
    t,
    displayName,
    displayText,
    singleParticipant,
    lastActivity,
    selectedProfileType,
    hasUnreadMessages,
    handleClickConversation,
  };
}
