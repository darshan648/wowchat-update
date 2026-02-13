import { WhatsAppInput } from '../../channel/whatsapp/components/whatsapp-input';
import { EmailInputWrapper } from '../../channel/email/components/email-input-wrapper';
import { LiveChatInputWrapper } from '../../channel/livechat/components/livechat-input-wrapper';
import { MessengerInputWrapper } from '../../channel/messenger/components/messenger-input-wrapper';

interface FileData {
  fileContent: string;
  fileName: string;
  isCustom: boolean;
}

interface ConversationInputProps {
  hasConversation: boolean;
  filteredParticipants: any;
  selectedConversationId: string | null;

  // Common props
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void | Promise<any>;

  // WhatsApp props
  handleSendMessage?: (message: string, fileData?: any, template?: any, variables?: any) => void;
  handleChangeFile?: (data: FileData) => void;
  fileData?: any;
  handleCancelMedia?: () => void;
  fileSelectRef?: React.RefObject<HTMLInputElement>;
  handleSelectTemplate?: (template: any) => void;
  TamplateDiaLog?: any;
  selectedTemplate?: any;
  selectedVariable?: any;
  getMediaUrl?: any;
  sendDisable?: boolean;
  selectedQuotedMessage?: any;
  handleCancelQuotedMessage?: () => void;
  isSendMessageLoading?: boolean;
  messages?: any[];

  // Messenger props
  handleMessengerSendMessage?: (
    message: string,
    fileData?: any,
    template?: any,
    variables?: any
  ) => void;
  messengerSelectedQuotedMessage?: any;
  handleMessengerCancelQuotedMessage?: () => void;
  isMessengerSendMessageLoading?: boolean;
  messengerMessages?: any[];

  // Email props
  handleSendEmail?: (conversationID: any, emailData: any) => void;
  loginApiData?: any;
  emailListData?: any[];
  isSendEmailLoading?: boolean;

  // LiveChat props
  handleLiveChatMessageSend?: (conversationID: any, message: string) => void;
  isLiveChatMessageLoader?: boolean;
  isSendLiveChatMessageLoader?: boolean;
  livechatMessages?: any[];
}

export function ConversationInput(props: ConversationInputProps) {
  const { hasConversation, filteredParticipants, selectedConversationId } = props;

  // Don't render input if there's no conversation
  if (!hasConversation) {
    return null;
  }

  const channelType = filteredParticipants?.channel?.channelType;

  switch (channelType) {
    case 'EMAIL':
      return (
        <EmailInputWrapper
          handleSendEmail={props.handleSendEmail!}
          recipients={filteredParticipants}
          selectedConversationId={selectedConversationId}
          loginApiData={props.loginApiData}
          emailListData={props.emailListData ?? []}
          disabled={props.isSendEmailLoading ?? false}
          updateConversationAssignee={props.updateConversationAssignee}
          isSendEmailLoading={props.isSendEmailLoading ?? false}
          messages={props.emailListData ?? []}
        />
      );

    case 'VOICE':
      // No input for VOICE
      return null;

    case 'LIVE_CHAT':
      return (
        <LiveChatInputWrapper
          channelType={channelType}
          recipients={filteredParticipants}
          selectedConversationId={selectedConversationId}
          disabled={
            (!filteredParticipants && !selectedConversationId) ||
            (props.isLiveChatMessageLoader ?? false)
          }
          handleSendMessageVal={props.handleLiveChatMessageSend!}
          updateConversationAssignee={props.updateConversationAssignee}
          isSendMessageLoading={props.isSendLiveChatMessageLoader ?? false}
          messages={props.livechatMessages ?? []}
        />
      );

    case 'INSTAGRAM':
    case 'MESSENGER':
    case 'SMS':
    case 'LINE':
    case 'TELEGRAM':
    case 'MICROSOFTTEAMS':
      return (
        <MessengerInputWrapper
          channelType={channelType}
          recipients={filteredParticipants}
          selectedConversationId={selectedConversationId}
          disabled={
            (!filteredParticipants && !selectedConversationId) ||
            (props.isMessengerSendMessageLoading ?? false)
          }
          handleSendMessageVal={props.handleMessengerSendMessage!}
          handleChangeFile={props.handleChangeFile!}
          fileData={props.fileData}
          handleCancelMedia={props.handleCancelMedia!}
          fileSelecetRef={props.fileSelectRef!}
          handleSelectTemplate={props.handleSelectTemplate!}
          TamplateDiaLog={props.TamplateDiaLog}
          selectedTemplate={props.selectedTemplate}
          selectedVariable={props.selectedVariable}
          getMediaUrl={props.getMediaUrl}
          sendDisable={props.sendDisable ?? false}
          selectedQuotedMessage={props.messengerSelectedQuotedMessage}
          handleCancelQuotedMessage={props.handleMessengerCancelQuotedMessage!}
          updateConversationAssignee={props.updateConversationAssignee}
          isSendMessageLoading={props.isMessengerSendMessageLoading ?? false}
          messages={props.messengerMessages ?? []}
        />
      );

    case 'WHATSAPP':
    default:
      return (
        <WhatsAppInput
          recipients={filteredParticipants}
          selectedConversationId={selectedConversationId}
          disabled={
            (!filteredParticipants && !selectedConversationId) ||
            !!props.selectedTemplate ||
            (props.isSendMessageLoading ?? false)
          }
          handleSendMessageVal={props.handleSendMessage!}
          handleChangeFile={props.handleChangeFile!}
          fileData={props.fileData}
          handleCancelMedia={props.handleCancelMedia!}
          fileSelecetRef={props.fileSelectRef!}
          handleSelectTemplate={props.handleSelectTemplate!}
          TamplateDiaLog={props.TamplateDiaLog}
          selectedTemplate={props.selectedTemplate}
          selectedVariable={props.selectedVariable}
          getMediaUrl={props.getMediaUrl}
          sendDisable={props.sendDisable ?? false}
          selectedQuotedMessage={props.selectedQuotedMessage}
          handleCancelQuotedMessage={props.handleCancelQuotedMessage!}
          updateConversationAssignee={props.updateConversationAssignee}
          isSendMessageLoading={props.isSendMessageLoading ?? false}
          messages={props.messages ?? []}
        />
      );
  }
}
