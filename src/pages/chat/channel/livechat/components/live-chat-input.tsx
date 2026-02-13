import { LiveChatInputUI } from './ui';
import { useLiveChatInput } from '../hooks';

// ----------------------------------------------------------------------

type Props = {
  channelType: string;
  disabled: boolean;
  recipients: any;
  selectedConversationId: string | null;
  handleSendMessageVal: (conversationId: string, messageData: any) => void;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendMessageLoading: boolean;
  messages: any;
};

export function LiveChatInput({
  channelType,
  disabled,
  recipients,
  selectedConversationId,
  handleSendMessageVal,
  updateConversationAssignee,
  isSendMessageLoading,
  messages,
}: Props) {
  const hookData = useLiveChatInput({
    recipients,
    selectedConversationId,
    handleSendMessageVal,
    updateConversationAssignee,
    isSendMessageLoading,
    messages,
  });

  return (
    <LiveChatInputUI
      {...hookData}
      channelType={channelType}
      selectedConversationId={selectedConversationId}
      isSendMessageLoading={isSendMessageLoading}
    />
  );
}
