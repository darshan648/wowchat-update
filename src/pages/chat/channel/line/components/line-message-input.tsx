import { useLineInput } from '../hooks';
import { LineMessageInputUI } from './ui';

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
};

export function LineMessageInput({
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
}: Props) {
  const hookData = useLineInput({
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
    TamplateDiaLog,
  });

  return (
    <LineMessageInputUI
      {...hookData}
      selectedTemplate={selectedTemplate}
      selectedQuotedMessage={selectedQuotedMessage}
      handleCancelQuotedMessage={handleCancelQuotedMessage}
      TamplateDiaLog={TamplateDiaLog}
      handleChangeFile={handleChangeFile}
      handleSelectTemplate={handleSelectTemplate}
      fileSelecetRef={fileSelecetRef}
    />
  );
}
