import { m, AnimatePresence } from 'framer-motion';

import Box from '@mui/material/Box';

import { EmptyContent } from 'src/components/empty-content';

import { ChatNavItem } from './chat-nav-item';
import { ChatNavItemSkeleton } from '../../../shared/misc/chat-skeleton';

// ----------------------------------------------------------------------

type Props = {
  conversations: any;
  selectedConversationId: string | null;
  collapseDesktop: boolean;
  onCloseMobile: () => void;
  handleClickConversation: (conversationId: string) => void;
  isCoversationLoading: boolean;
  isInitialLoad: boolean;
  t: (key: string) => string;
};

export function ChatNavList({
  conversations,
  selectedConversationId,
  collapseDesktop,
  onCloseMobile,
  handleClickConversation,
  isCoversationLoading,
  isInitialLoad,
  t,
}: Props) {
  const renderLoading = () => <ChatNavItemSkeleton itemCount={7} />;

  // Show loading skeleton only on initial load
  if (isInitialLoad && isCoversationLoading) {
    return renderLoading();
  }

  if (!isCoversationLoading && conversations?.length === 0) {
    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
        }}
      >
        <EmptyContent title={t('NO_CHATS_FOUND_FOR_THIS_CHANNEL')} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <nav style={{ flexGrow: 1 }}>
        <Box component="ul">
          <AnimatePresence mode="popLayout">
            {conversations.map((conversation: any, index: number) => (
              <m.div
                key={conversation.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{
                  duration: 0.2,
                  delay: isInitialLoad ? index * 0.03 : 0,
                  ease: 'easeOut',
                  layout: { duration: 0.2 },
                }}
              >
                <ChatNavItem
                  collapse={collapseDesktop}
                  conversation={conversation}
                  selected={conversation.id === selectedConversationId}
                  onCloseMobile={onCloseMobile}
                  onConversationClick={() => handleClickConversation(conversation.id)}
                  selectedConversationId={selectedConversationId}
                />
              </m.div>
            ))}
          </AnimatePresence>
        </Box>
      </nav>
      {!isInitialLoad && isCoversationLoading && renderLoading()}
    </Box>
  );
}
