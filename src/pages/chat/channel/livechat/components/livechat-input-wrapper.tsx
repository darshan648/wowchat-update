import { LiveChatInput } from './live-chat-input';

interface LiveChatInputWrapperProps {
  channelType: string;
  recipients: any;
  selectedConversationId: string | null;
  disabled: boolean;
  handleSendMessageVal: (conversationID: any, message: string) => void;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendMessageLoading: boolean;
  messages: any[];
}

export function LiveChatInputWrapper({
  channelType,
  recipients,
  selectedConversationId,
  disabled,
  handleSendMessageVal,
  updateConversationAssignee,
  isSendMessageLoading,
  messages,
}: LiveChatInputWrapperProps) {
  return (
    <LiveChatInput
      channelType={channelType}
      recipients={recipients}
      selectedConversationId={selectedConversationId}
      disabled={(!recipients && !selectedConversationId) || isSendMessageLoading}
      handleSendMessageVal={handleSendMessageVal}
      updateConversationAssignee={updateConversationAssignee}
      isSendMessageLoading={isSendMessageLoading}
      messages={messages}
    />
  );
}
