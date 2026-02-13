import ListItemButton from '@mui/material/ListItemButton';

import { ChatNavAvatar } from './chat-nav-avatar';
import { ChatNavExpandedView } from './chat-nav-expanded-view';
import { ChatNavCollapsedView } from './chat-nav-collapsed-view';
import { useChatNavItemLogic } from '../hooks/chat-nav-item-logic';

type Props = {
  selected: boolean;
  collapse: boolean;
  onCloseMobile: () => void;
  conversation: any;
  onConversationClick?: (conversationId: string) => void;
  selectedConversationId: string | null;
};

export function ChatNavItem({
  selected,
  collapse,
  conversation,
  onCloseMobile,
  onConversationClick,
  selectedConversationId,
}: Props) {
  const {
    theme,
    t,
    displayName,
    displayText,
    singleParticipant,
    lastActivity,
    selectedProfileType,
    hasUnreadMessages,
    handleClickConversation,
  } = useChatNavItemLogic({
    conversation,
    selectedConversationId,
    onCloseMobile,
    onConversationClick,
  });
  return (
    <ListItemButton
      onClick={handleClickConversation}
      sx={{
        py: 1.25,
        px: 1.5,
        gap: 1.5,
        minHeight: 68,
        borderBottom: `1px solid ${theme.palette.divider}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        borderRadius: 0,

        transition: 'all 0.2s ease',
        ...(selected && {
          backgroundColor: 'action.selected',
          borderLeft: `3px solid ${theme.palette.primary.main}`,
        }),
        ...(collapse && {
          flexDirection: 'column',
          justifyContent: 'center',
          py: 1.5,
          px: 1,
        }),
        '&:hover': {
          backgroundColor: 'action.hover',
        },
      }}
    >
      <ChatNavAvatar
        conversation={conversation}
        singleParticipant={singleParticipant}
        displayName={displayName}
        hasUnreadMessages={hasUnreadMessages}
        collapse={collapse}
      />
      {!collapse && (
        <ChatNavExpandedView
          displayName={displayName}
          displayText={displayText}
          lastActivity={lastActivity}
          selectedProfileType={selectedProfileType}
          hasUnreadMessages={hasUnreadMessages}
          conversation={conversation}
          t={t}
        />
      )}
      {collapse && (
        <ChatNavCollapsedView
          displayName={displayName}
          displayText={displayText}
          hasUnreadMessages={hasUnreadMessages}
          conversation={conversation}
          singleParticipant={singleParticipant}
          collapse={collapse}
        />
      )}
    </ListItemButton>
  );
}
