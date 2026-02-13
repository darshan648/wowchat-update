import { WhatsAppMessageInputUI } from './ui';
import { useWhatsAppMessageInput } from '../hooks';

// ----------------------------------------------------------------------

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
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void | Promise<any>;
  isSendMessageLoading: boolean;
  messages: any;
};

export function ChatMessageInput({
  disabled,
  recipients,
  selectedConversationId,
  handleSendMessageVal,
  handleChangeFile,
  fileData,
  handleCancelMedia,
  fileSelecetRef,
  handleSelectTemplate,
  TamplateDiaLog,
  selectedTemplate,
  selectedVariable,
  getMediaUrl,
  sendDisable,
  selectedQuotedMessage,
  handleCancelQuotedMessage,
  updateConversationAssignee,
  isSendMessageLoading = false,
  messages,
}: Props) {
  const hookData = useWhatsAppMessageInput({
    recipients,
    selectedConversationId,
    handleSendMessageVal,
    handleChangeFile,
    fileData,
    handleCancelMedia,
    fileSelecetRef,
    selectedTemplate,
    selectedVariable,
    getMediaUrl,
    sendDisable,
    selectedQuotedMessage,
    handleCancelQuotedMessage,
    updateConversationAssignee,
    isSendMessageLoading,
    messages,
    TamplateDiaLog,
    handleSelectTemplate,
  });

  return (
    <WhatsAppMessageInputUI
      {...hookData}
      disabled={disabled}
      selectedConversationId={selectedConversationId}
      handleChangeFile={handleChangeFile}
      fileSelecetRef={fileSelecetRef}
      selectedTemplate={selectedTemplate}
      selectedQuotedMessage={selectedQuotedMessage}
      handleCancelQuotedMessage={handleCancelQuotedMessage}
      isSendMessageLoading={isSendMessageLoading}
      TamplateDiaLog={TamplateDiaLog}
      handleSelectTemplate={handleSelectTemplate}
      recipients={recipients}
    />
  );
}
