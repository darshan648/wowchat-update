import { MessengerInput } from './messenger-input';

interface FileData {
  fileContent: string;
  fileName: string;
  isCustom: boolean;
}

interface MessengerInputWrapperProps {
  channelType: string;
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
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendMessageLoading: boolean;
  messages: any[];
}

export function MessengerInputWrapper({
  channelType,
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
}: MessengerInputWrapperProps) {
  return (
    <MessengerInput
      channelType={channelType}
      recipients={recipients}
      selectedConversationId={selectedConversationId}
      disabled={(!recipients && !selectedConversationId) || isSendMessageLoading}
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
