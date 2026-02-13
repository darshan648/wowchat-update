import { ChatMessengerListUI } from './ui';
import { useMessengerList } from '../hooks';

// ----------------------------------------------------------------------

type Props = {
  loading: boolean;
  messages: any[];
  participants: any;
  showCheckBox: boolean;
  handlePinMessage: (id: string) => void;
  pinMessage?: any;
  fileData: any;
  handleCancelMedia: () => void;
  handleScroll: (event: any) => void;
  scrollContainerRef: any;
  loginApiData: any;
  handleQuotedMessage: (message: any) => void;
  isSendMessageLoading: boolean;
  handleSelectedMessageTicket: (message: any) => void;
  handleResetMessageList: () => void;
};

export function ChatMessengerList({
  messages = [],
  participants,
  loading,
  showCheckBox,
  handlePinMessage,
  pinMessage,
  fileData,
  handleCancelMedia,
  handleScroll,
  scrollContainerRef,
  loginApiData,
  handleQuotedMessage,
  isSendMessageLoading,
  handleSelectedMessageTicket,
  handleResetMessageList,
}: Props) {
  const hookData = useMessengerList({
    messages,
    loading,
    scrollContainerRef,
    isSendMessageLoading,
    showCheckBox,
    handleSelectedMessageTicket,
    handleResetMessageList,
  });

  return (
    <ChatMessengerListUI
      {...hookData}
      messages={messages}
      participants={participants}
      showCheckBox={showCheckBox}
      handlePinMessage={handlePinMessage}
      pinMessage={pinMessage}
      handleScroll={handleScroll}
      scrollContainerRef={scrollContainerRef}
      loginApiData={loginApiData}
      handleQuotedMessage={handleQuotedMessage}
      isSendMessageLoading={isSendMessageLoading}
    />
  );
}
