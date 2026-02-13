// ----------------------------------------------------------------------

import { MessengerInputUI } from './ui';
import { useMessengerInput } from '../hooks';

type Props = {
  disabled: boolean;
  recipients: any;
  selectedConversationId: string | null;
  handleSendMessageVal: (conversationId: string, messageData: any) => void;
  handleChangeFile: (fileData: {
    fileContent: string;
    fileName: string;
    isCustom: boolean;
  }) => void;
  fileData: any;
  handleCancelMedia: () => void;
  fileSelecetRef: any;
  handleSelectTemplate: (value: any) => void;
  TamplateDiaLog: any;
  selectedTemplate: any;
  selectedVariable: any;
  getMediaUrl: any;
  sendDisable: boolean;
  selectedQuotedMessage: any;
  handleCancelQuotedMessage: () => void;
  channelType: string;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendMessageLoading?: boolean;
  messages: any;
};

export function MessengerInput({
  recipients,
  selectedConversationId,
  handleSendMessageVal,
  handleChangeFile,
  fileData,
  handleCancelMedia,
  fileSelecetRef,
  selectedTemplate,
  sendDisable,
  selectedQuotedMessage,
  handleCancelQuotedMessage,
  channelType,
  updateConversationAssignee,
  handleSelectTemplate,
  TamplateDiaLog,
  isSendMessageLoading = false,
  messages,
}: Props) {
  const hookData = useMessengerInput({
    recipients,
    selectedConversationId,
    handleSendMessageVal,
    handleChangeFile,
    fileData,
    handleCancelMedia,
    fileSelecetRef,
    selectedTemplate,
    sendDisable,
    selectedQuotedMessage,
    handleCancelQuotedMessage,
    channelType,
    updateConversationAssignee,
    isSendMessageLoading,
    messages,
    TamplateDiaLog,
  });

  return (
    <MessengerInputUI
      {...hookData}
      selectedTemplate={selectedTemplate}
      selectedQuotedMessage={selectedQuotedMessage}
      handleCancelQuotedMessage={handleCancelQuotedMessage}
      channelType={channelType}
      isSendMessageLoading={isSendMessageLoading}
      selectedConversationId={selectedConversationId}
      handleChangeFile={handleChangeFile}
      recipients={recipients}
      handleSelectTemplate={handleSelectTemplate}
      TamplateDiaLog={TamplateDiaLog}
      handleCancelMedia={handleCancelMedia}
      fileSelecetRef={fileSelecetRef}
    />
  );
}
