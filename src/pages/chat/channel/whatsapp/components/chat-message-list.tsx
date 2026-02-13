import { WhatsAppMessageListUI } from './ui';
import { useWhatsAppMessageList } from '../hooks';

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

export function ChatMessageList({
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
  const hookData = useWhatsAppMessageList({
    messages,
    loading,
    scrollContainerRef,
    isSendMessageLoading,
    showCheckBox,
    handleSelectedMessageTicket,
    handleResetMessageList,
  });

  return (
    <WhatsAppMessageListUI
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
