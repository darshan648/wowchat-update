import { useEffect, useState } from 'react';

import { ChatNavUI } from './chat-nav-ui';
import { useChatNav } from '../../hooks/use-chat-nav';
import { useChatNavLogic } from './hooks/chat-nav-logic';

import type { UseNavCollapseReturn } from '../../../hooks/use-collapse-nav';

// ----------------------------------------------------------------------

type Props = {
  loading: boolean;
  selectedConversationId: string | null;
  collapseNav: UseNavCollapseReturn;
  conversations: any;
  newConversationMenu: any;
  handleSubmitData: (value: any) => void;
  handleClickConversation: (conversationId: string) => void;
  handleSearchContactsVal: (inputValue: string) => void;
  handleScrollConveration?: (event: any) => void;
  handleConversationFilter: (filters: any) => void;
  isCoversationLoading: boolean;
  selectedChannelName: string;
  scrollContainerRef: any;
};

export function ChatNav({
  loading,
  collapseNav,
  conversations,
  selectedConversationId,
  newConversationMenu,
  handleSubmitData,
  handleClickConversation,
  handleSearchContactsVal,
  handleScrollConveration,
  isCoversationLoading,
  handleConversationFilter,
  selectedChannelName,
  scrollContainerRef,
}: Props) {
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const chatNavProps = useChatNav({
    collapseNav,
    conversations,
    handleClickConversation,
    handleSearchContactsVal,
  });

  const { sortedConversations } = useChatNavLogic({ conversations });

  // Track when conversations have loaded at least once
  useEffect(() => {
    if (conversations?.length > 0 && isInitialLoad) {
      setIsInitialLoad(false);
    }
  }, [conversations, isInitialLoad]);

  return (
    <ChatNavUI
      loading={loading}
      selectedConversationId={selectedConversationId}
      conversations={sortedConversations}
      newConversationMenu={newConversationMenu}
      handleSubmitData={handleSubmitData}
      handleClickConversation={handleClickConversation}
      handleScrollConveration={handleScrollConveration}
      handleConversationFilter={handleConversationFilter}
      isCoversationLoading={isCoversationLoading}
      isInitialLoad={isInitialLoad}
      selectedChannelName={selectedChannelName}
      scrollContainerRef={scrollContainerRef}
      {...chatNavProps}
    />
  );
}
