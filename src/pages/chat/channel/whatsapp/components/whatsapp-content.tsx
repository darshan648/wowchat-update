import { EmptyConversation } from 'src/pages/chat/components/shared/empty-states';
import { MessageLoadingState } from 'src/pages/chat/components/shared/loading-states';
import { ChatMessageList } from 'src/pages/chat/channel/whatsapp/components/chat-message-list';

interface WhatsAppContentProps {
  messages: any[];
  participants: any;
  loading: boolean;
  isSendMessageLoading: boolean;
  showCheckBox: boolean;
  handlePinMessage: (messageId: string) => void;
  pinMessage: any;
  fileData: any;
  handleCancelMedia: () => void;
  handleScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  loginApiData: any;
  handleQuotedMessage: (message: any) => void;
  handleSelectedMessageTicket: (message: any) => void;
  handleResetMessageList: () => void;
}

export function WhatsAppContent({
  messages,
  participants,
  loading,
  isSendMessageLoading,
  showCheckBox,
  handlePinMessage,
  pinMessage,
  fileData,
  handleCancelMedia,
  handleScroll,
  scrollContainerRef,
  loginApiData,
  handleQuotedMessage,
  handleSelectedMessageTicket,
  handleResetMessageList,
}: WhatsAppContentProps) {
  // Show loading state only when initially loading and no messages
  if (loading && !isSendMessageLoading && (!messages || messages.length === 0)) {
    return <MessageLoadingState />;
  }

  // Show empty state when no messages and not loading
  if ((!messages || messages.length === 0) && !loading && !isSendMessageLoading) {
    return <EmptyConversation />;
  }

  // Render message list
  return (
    <ChatMessageList
      messages={messages ?? []}
      participants={participants}
      loading={loading}
      showCheckBox={showCheckBox}
      handlePinMessage={handlePinMessage}
      pinMessage={pinMessage}
      fileData={fileData}
      handleCancelMedia={handleCancelMedia}
      handleScroll={handleScroll}
      scrollContainerRef={scrollContainerRef}
      loginApiData={loginApiData}
      handleQuotedMessage={handleQuotedMessage}
      isSendMessageLoading={isSendMessageLoading}
      handleSelectedMessageTicket={handleSelectedMessageTicket}
      handleResetMessageList={handleResetMessageList}
    />
  );
}
