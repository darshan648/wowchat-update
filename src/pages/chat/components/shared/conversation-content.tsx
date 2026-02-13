import { lazy, Suspense } from 'react';

import { ErrorFallback } from './error-fallback';
import { ChatErrorBoundary } from './error-boundary';
import { UnsupportedChannel, NoConversationSelected } from './empty-states';
import { CallLoadingState, EmailLoadingState, MessageLoadingState } from './loading-states';

// Lazy load channel components for code splitting
const CallContent = lazy(() =>
  import('../../channel/call/components/call-content').then((m) => ({ default: m.CallContent }))
);
const EmailContent = lazy(() =>
  import('../../channel/email/components/email-content').then((m) => ({ default: m.EmailContent }))
);
const LiveChatContent = lazy(() =>
  import('../../channel/livechat/components/livechat-content').then((m) => ({
    default: m.LiveChatContent,
  }))
);
const WhatsAppContent = lazy(() =>
  import('../../channel/whatsapp/components/whatsapp-content').then((m) => ({
    default: m.WhatsAppContent,
  }))
);
const MessengerContent = lazy(() =>
  import('../../channel/messenger/components/messenger-content').then((m) => ({
    default: m.MessengerContent,
  }))
);

interface ConversationContentProps {
  selectedConversationId: string | null;
  filteredParticipants: any;

  // WhatsApp props
  messages?: any[];
  isMessageListLoading?: boolean;
  isSendMessageLoading?: boolean;
  showCheckBox?: boolean;
  handlePinMessage?: (messageId: string) => void;
  pinMessage?: any;
  fileData?: any;
  handleCancelMedia?: () => void;
  handleScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
  scrollContainerRef?: React.RefObject<HTMLDivElement>;
  loginApiData?: any;
  handleQuotedMessage?: (message: any) => void;
  handleSelectedMessageTicket?: (message: any) => void;
  handleResetMessageList?: () => void;

  // Messenger props
  messengerMessages?: any[];
  isMessengerMessageListLoading?: boolean;
  isMessengerSendMessageLoading?: boolean;
  handleMessengerScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
  messengerScrollContainerRef?: React.RefObject<HTMLDivElement>;
  handleMessengerQuotedMessage?: (message: any) => void;

  // Email props
  emailListData?: any[];
  isEmailListLoading?: boolean;
  isSendEmailLoading?: boolean;
  handleScrollEmail?: (event: React.UIEvent<HTMLDivElement>) => void;
  scrollEmailContainerRef?: React.RefObject<HTMLDivElement>;
  getMediaUrl?: any;

  // LiveChat props
  livechatMessages?: any[];
  isLiveChatMessageLoader?: boolean;
  isSendLiveChatMessageLoader?: boolean;
  handleLiveChatScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
  scrollContainerLiveChatRef?: React.RefObject<HTMLDivElement>;

  // Call props
  calls?: any[];
  isCallListLoading?: boolean;
  handleCallScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
}

export function ConversationContent(props: ConversationContentProps) {
  const { selectedConversationId, filteredParticipants } = props;

  // Show empty state when no conversation is selected
  if (!selectedConversationId || !filteredParticipants) {
    return <NoConversationSelected />;
  }

  const channelType = filteredParticipants?.channel?.channelType;

  switch (channelType) {
    case 'VOICE':
      return (
        <ChatErrorBoundary fallback={<ErrorFallback message="Error loading call channel" />}>
          <Suspense fallback={<CallLoadingState />}>
            <CallContent
              calls={props.calls ?? []}
              participants={filteredParticipants}
              loading={props.isCallListLoading ?? false}
              handleCallScroll={props.handleCallScroll!}
            />
          </Suspense>
        </ChatErrorBoundary>
      );

    case 'WHATSAPP':
      return (
        <ChatErrorBoundary fallback={<ErrorFallback message="Error loading WhatsApp channel" />}>
          <Suspense fallback={<MessageLoadingState />}>
            <WhatsAppContent
              messages={props.messages ?? []}
              participants={filteredParticipants}
              loading={props.isMessageListLoading ?? false}
              isSendMessageLoading={props.isSendMessageLoading ?? false}
              showCheckBox={props.showCheckBox ?? false}
              handlePinMessage={props.handlePinMessage!}
              pinMessage={props.pinMessage}
              fileData={props.fileData}
              handleCancelMedia={props.handleCancelMedia!}
              handleScroll={props.handleScroll!}
              scrollContainerRef={props.scrollContainerRef!}
              loginApiData={props.loginApiData}
              handleQuotedMessage={props.handleQuotedMessage!}
              handleSelectedMessageTicket={props.handleSelectedMessageTicket!}
              handleResetMessageList={props.handleResetMessageList!}
            />
          </Suspense>
        </ChatErrorBoundary>
      );

    case 'INSTAGRAM':
    case 'MESSENGER':
    case 'SMS':
    case 'LINE':
    case 'TELEGRAM':
    case 'MICROSOFTTEAMS':
      return (
        <ChatErrorBoundary
          fallback={<ErrorFallback message={`Error loading ${channelType} channel`} />}
        >
          <Suspense fallback={<MessageLoadingState />}>
            <MessengerContent
              messages={props.messengerMessages ?? []}
              participants={filteredParticipants}
              loading={props.isMessengerMessageListLoading ?? false}
              isSendMessageLoading={props.isMessengerSendMessageLoading ?? false}
              showCheckBox={props.showCheckBox ?? false}
              handlePinMessage={props.handlePinMessage!}
              pinMessage={props.pinMessage}
              fileData={props.fileData}
              handleCancelMedia={props.handleCancelMedia!}
              handleScroll={props.handleMessengerScroll!}
              scrollContainerRef={props.messengerScrollContainerRef!}
              loginApiData={props.loginApiData}
              handleQuotedMessage={props.handleMessengerQuotedMessage!}
              handleSelectedMessageTicket={props.handleSelectedMessageTicket!}
              handleResetMessageList={props.handleResetMessageList!}
            />
          </Suspense>
        </ChatErrorBoundary>
      );

    case 'EMAIL':
      return (
        <ChatErrorBoundary fallback={<ErrorFallback message="Error loading email channel" />}>
          <Suspense fallback={<EmailLoadingState />}>
            <EmailContent
              emailListData={props.emailListData ?? []}
              participants={filteredParticipants}
              loginApiData={props.loginApiData}
              scrollContainerRef={props.scrollEmailContainerRef!}
              handleScrollEmail={props.handleScrollEmail!}
              loading={props.isEmailListLoading ?? false}
              isSendEmailLoading={props.isSendEmailLoading ?? false}
              getMediaUrl={props.getMediaUrl}
            />
          </Suspense>
        </ChatErrorBoundary>
      );

    case 'LIVE_CHAT':
      return (
        <ChatErrorBoundary fallback={<ErrorFallback message="Error loading live chat channel" />}>
          <Suspense fallback={<MessageLoadingState />}>
            <LiveChatContent
              messages={props.livechatMessages ?? []}
              participants={filteredParticipants}
              loading={props.isLiveChatMessageLoader ?? false}
              isSendMessageLoading={props.isSendLiveChatMessageLoader ?? false}
              handleScroll={props.handleLiveChatScroll!}
              scrollContainerRef={props.scrollContainerLiveChatRef!}
              loginApiData={props.loginApiData}
              showCheckBox={props.showCheckBox ?? false}
              handleSelectedMessageTicket={props.handleSelectedMessageTicket!}
              handleResetMessageList={props.handleResetMessageList!}
            />
          </Suspense>
        </ChatErrorBoundary>
      );

    default:
      return <UnsupportedChannel />;
  }
}
