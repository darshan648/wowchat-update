import { ChatMessageInput } from './chat-message-input';

interface FileData {
  fileContent: string;
  fileName: string;
  isCustom: boolean;
}

interface WhatsAppInputProps {
  recipients: any;
  selectedConversationId: string | null;
  disabled: boolean;
  handleSendMessageVal: (message: string, fileData?: any, template?: any, variables?: any) => void;
  handleChangeFile: (data: FileData) => void;
  fileData: any;
  handleCancelMedia: () => void;
  fileSelecetRef: React.RefObject<HTMLInputElement>;
  handleSelectTemplate: (template: any) => void;
  TamplateDiaLog: any;
  selectedTemplate: any;
  selectedVariable: any;
  getMediaUrl: any;
  sendDisable: boolean;
  selectedQuotedMessage: any;
  handleCancelQuotedMessage: () => void;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void | Promise<any>;
  isSendMessageLoading: boolean;
  messages: any[];
}

export function WhatsAppInput({
  recipients,
  selectedConversationId,
  disabled,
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
  isSendMessageLoading,
  messages,
}: WhatsAppInputProps) {
  return (
    <ChatMessageInput
      recipients={recipients}
      selectedConversationId={selectedConversationId}
      disabled={
        (!recipients && !selectedConversationId) || selectedTemplate || isSendMessageLoading
      }
      handleSendMessageVal={handleSendMessageVal}
      handleChangeFile={handleChangeFile}
      fileData={fileData}
      handleCancelMedia={handleCancelMedia}
      fileSelecetRef={fileSelecetRef}
      handleSelectTemplate={handleSelectTemplate}
      TamplateDiaLog={TamplateDiaLog}
      selectedTemplate={selectedTemplate}
      selectedVariable={selectedVariable}
      getMediaUrl={getMediaUrl}
      sendDisable={sendDisable}
      selectedQuotedMessage={selectedQuotedMessage}
      handleCancelQuotedMessage={handleCancelQuotedMessage}
      updateConversationAssignee={updateConversationAssignee}
      isSendMessageLoading={isSendMessageLoading}
      messages={messages}
    />
  );
}
