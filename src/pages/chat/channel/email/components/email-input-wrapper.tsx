import { EmailInput } from './email-input';

interface EmailInputWrapperProps {
  handleSendEmail: (conversationId: any, emailData: any) => void;
  recipients: any;
  selectedConversationId: string | null;
  loginApiData: any;
  emailListData: any[];
  disabled: boolean;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendEmailLoading: boolean;
  messages: any[];
}

export function EmailInputWrapper({
  handleSendEmail,
  recipients,
  selectedConversationId,
  loginApiData,
  emailListData,
  disabled,
  updateConversationAssignee,
  isSendEmailLoading,
  messages,
}: EmailInputWrapperProps) {
  return (
    <EmailInput
      handleSendEmail={handleSendEmail}
      recipients={recipients}
      selectedConversationId={selectedConversationId}
      loginApiData={loginApiData}
      emailListData={emailListData}
      disabled={isSendEmailLoading}
      updateConversationAssignee={updateConversationAssignee}
      isSendEmailLoading={isSendEmailLoading}
      messages={emailListData}
    />
  );
}
