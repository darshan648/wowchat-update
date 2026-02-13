import { EmptyConversation } from 'src/pages/chat/components/shared/empty-states';
import { MessageLoadingState } from 'src/pages/chat/components/shared/loading-states';

import { LiveChatMessageList } from './live-chat-message-list';

interface LiveChatContentProps {
  messages: any[];
  participants: any;
  loading: boolean;
  isSendMessageLoading: boolean;
  handleScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  loginApiData: any;
  showCheckBox: boolean;
  handleSelectedMessageTicket: (message: any) => void;
  handleResetMessageList: () => void;
}

export function LiveChatContent({
  messages,
  participants,
  loading,
  isSendMessageLoading,
  handleScroll,
  scrollContainerRef,
  loginApiData,
  showCheckBox,
  handleSelectedMessageTicket,
  handleResetMessageList,
}: LiveChatContentProps) {
  // Show loading state when initially loading and no messages
  if (loading && (!messages || messages?.length === 0)) {
    return <MessageLoadingState />;
  }

  // Show empty state when no messages and not loading
  if (!loading && (!messages || messages?.length === 0)) {
    return <EmptyConversation />;
  }

  // Render message list
  return (
    <LiveChatMessageList
      messages={messages ?? []}
      participants={participants}
      loading={loading}
      handleScroll={handleScroll}
      scrollContainerRef={scrollContainerRef}
      loginApiData={loginApiData}
      isSendMessageLoading={isSendMessageLoading}
      showCheckBox={showCheckBox}
      handleSelectedMessageTicket={handleSelectedMessageTicket}
      handleResetMessageList={handleResetMessageList}
    />
  );
}
