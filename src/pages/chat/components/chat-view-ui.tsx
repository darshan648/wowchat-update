import { ChatNav } from './layout/nav/chat-nav';
import { ChatLayout } from './layout/chat-layout';
import { SelectedMedia } from './media/selected-media';
import { ChatPannel } from './layout/panel/chat-pannel';
import { ChatRoomSingle } from './shared/room/chat-room-single';
import { ConversationInput } from './shared/conversation-input';
import { SelectedTemplate } from './shared/dialogs/select-template';
import { ConversationContent } from './shared/conversation-content';
import { ChatHeaderDetail } from './layout/header/chat-header-detail';
import { LineSelectedTemplate } from '../channel/line/components/line-select-template';

// ----------------------------------------------------------------------

export function ChatViewUI({
  // State
  selectedConversationId,
  mobileDetailsOpen,
  sendDisable,
  selectMessageChat,
  isNavMini,
  navVars,
  loginApiData,
  authDetails,

  // Hooks return values
  roomNav,
  conversationsNav,
  getMediaUrl,

  // Chat Utilities
  setFileData,
  fileData,
  fileSelectRef,
  handleChangeFile,
  handleCancelMedia,
  TamplateDiaLog,
  selectedTemplate,
  handleSelectTemplate,
  handleCancelTemplate,
  setSelectedTemplate,
  selectedVariable,
  handleTemplateVariableChange,
  setSendDisable,

  // Channel List
  channelList,
  chatPannelList,
  handleScrollPannel,
  handlePannelClick,
  selectedChannelName,
  paths,
  scrollChannelRef,

  // Conversations
  conversations,
  handleScrollConveration,
  handleSearchContactsVal,
  handleAddConversation,
  newConversationMenu,
  handleUpdateConversation,
  isCoversationLoading,
  filteredParticipants,
  hasConversation,
  updateConversationAssignee,
  handleAddTicket,
  isTicketListCall,
  handleSelectedMessageTicket,
  selectedMessageList,
  handleResetMessageList,
  handleDeleteConversation,
  handleUpdateStatusConversation,
  handleConversationFilter,
  scrollConversationRef,

  // WhatsApp Messages
  messages,
  handleSendMessage,
  handlePinMessage,
  pinMessage,
  handleScroll,
  scrollContainerRef,
  isMessageListLoading,
  handleQuotedMessage,
  handleCancelQuotedMessage,
  selectedQuotedMessage,
  isSendMessageLoading,

  // Calls
  calls,
  handleCallScroll,
  isCallListLoading,

  // Email
  handleSendEmail,
  emailListData,
  handleScrollEmail,
  isEmailListLoading,
  isSendEmailLoading,
  handleDeleteEmail,
  scrollEmailContainerRef,

  // LiveChat
  handleLiveChatMessageSend,
  handleLiveChatScroll,
  livechatMessages,
  isLiveChatMessageLoader,
  scrollContainerLiveChatRef,
  isSendLiveChatMessageLoader,

  // Messenger
  messengerMessages,
  handleMessengerSendMessage,
  handleMessengerScroll,
  messengerScrollContainerRef,
  isMessengerMessageListLoading,
  handleMessengerQuotedMessage,
  handleMessengerCancelQuotedMessage,
  messengerSelectedQuotedMessage,
  isMessengerSendMessageLoading,

  // Handlers
  handleBack,
  handleClickConversation,
  onToggleNav,
  onCloseMobileDetails,
  onToggleMobileDetails,
}: any) {
  return (
    <ChatLayout
      detailsOpen={!!selectedConversationId}
      mobileDetailsOpen={mobileDetailsOpen}
      onCloseMobileDetails={onCloseMobileDetails}
      slots={{
        header: hasConversation ? (
          <ChatHeaderDetail
            onBack={handleBack}
            onToggleMobileDetails={onToggleMobileDetails}
            collapseNav={roomNav}
            participants={filteredParticipants}
            loading={false}
            selectMessageChat={selectMessageChat}
            updateConversationAssignee={updateConversationAssignee}
            handleAddTicket={handleAddTicket}
            selectedMessageList={selectedMessageList}
            showCheckBox={selectMessageChat.value}
            handleDeleteConversation={handleDeleteConversation}
            handleUpdateStatusConversation={handleUpdateStatusConversation}
            handleDeleteEmail={handleDeleteEmail}
          />
        ) : // <ChatHeaderCompose contacts={contacts} onAddRecipients={handleAddRecipients} />
        null,
        nav: (
          <ChatNav
            conversations={conversations}
            selectedConversationId={selectedConversationId}
            collapseNav={conversationsNav}
            loading={false}
            newConversationMenu={newConversationMenu}
            handleSubmitData={handleAddConversation}
            handleClickConversation={handleClickConversation}
            handleSearchContactsVal={handleSearchContactsVal}
            handleScrollConveration={handleScrollConveration}
            isCoversationLoading={isCoversationLoading}
            handleConversationFilter={handleConversationFilter}
            selectedChannelName={selectedChannelName}
            scrollContainerRef={scrollConversationRef}
          />
        ),
        pannel: (
          <ChatPannel
            data={chatPannelList}
            isNavMini={isNavMini}
            cssVars={navVars.section}
            onToggleNav={onToggleNav}
            handleScrollPannel={handleScrollPannel}
            handlePannelClick={handlePannelClick}
            selectedChannelName={selectedChannelName}
            scrollChannelRef={scrollChannelRef}
          />
        ),
        main: (
          <>
            {!fileData?.isCustom && (
              <SelectedMedia
                fileData={fileData?.fileContent ?? ''}
                fileName={fileData?.fileName ?? ''}
                handleCancelMedia={handleCancelMedia}
              />
            )}

            {selectedTemplate &&
              (filteredParticipants?.channel?.channelType === 'LINE' ? (
                <LineSelectedTemplate
                  selectedTemplate={selectedTemplate}
                  handleCancelTemplate={handleCancelTemplate}
                />
              ) : (
                <SelectedTemplate
                  selectedTemplate={selectedTemplate}
                  handleCancelTemplate={handleCancelTemplate}
                  participants={filteredParticipants}
                  handleTemplateVariableChange={handleTemplateVariableChange}
                  setSendDisable={setSendDisable}
                />
              ))}

            <ConversationContent
              selectedConversationId={selectedConversationId}
              filteredParticipants={filteredParticipants}
              // WhatsApp props
              messages={messages}
              isMessageListLoading={isMessageListLoading}
              isSendMessageLoading={isSendMessageLoading}
              showCheckBox={selectMessageChat.value}
              handlePinMessage={handlePinMessage}
              pinMessage={pinMessage}
              fileData={fileData}
              handleCancelMedia={handleCancelMedia}
              handleScroll={handleScroll}
              scrollContainerRef={scrollContainerRef}
              loginApiData={authDetails}
              handleQuotedMessage={handleQuotedMessage}
              handleSelectedMessageTicket={handleSelectedMessageTicket}
              handleResetMessageList={handleResetMessageList}
              // Messenger props
              messengerMessages={messengerMessages}
              isMessengerMessageListLoading={isMessengerMessageListLoading}
              isMessengerSendMessageLoading={isMessengerSendMessageLoading}
              handleMessengerScroll={handleMessengerScroll}
              messengerScrollContainerRef={messengerScrollContainerRef}
              handleMessengerQuotedMessage={handleMessengerQuotedMessage}
              // Email props
              emailListData={emailListData}
              isEmailListLoading={isEmailListLoading}
              isSendEmailLoading={isSendEmailLoading}
              handleScrollEmail={handleScrollEmail}
              scrollEmailContainerRef={scrollEmailContainerRef}
              getMediaUrl={getMediaUrl}
              // LiveChat props
              livechatMessages={livechatMessages}
              isLiveChatMessageLoader={isLiveChatMessageLoader}
              isSendLiveChatMessageLoader={isSendLiveChatMessageLoader}
              handleLiveChatScroll={handleLiveChatScroll}
              scrollContainerLiveChatRef={scrollContainerLiveChatRef}
              // Call props
              calls={calls}
              isCallListLoading={isCallListLoading}
              handleCallScroll={handleCallScroll}
            />

            <ConversationInput
              hasConversation={hasConversation}
              filteredParticipants={filteredParticipants}
              selectedConversationId={selectedConversationId}
              updateConversationAssignee={updateConversationAssignee}
              // WhatsApp props
              handleSendMessage={handleSendMessage}
              handleChangeFile={handleChangeFile}
              fileData={fileData}
              handleCancelMedia={handleCancelMedia}
              fileSelectRef={fileSelectRef}
              handleSelectTemplate={handleSelectTemplate}
              TamplateDiaLog={TamplateDiaLog}
              selectedTemplate={selectedTemplate}
              selectedVariable={selectedVariable}
              getMediaUrl={getMediaUrl}
              sendDisable={sendDisable}
              selectedQuotedMessage={selectedQuotedMessage}
              handleCancelQuotedMessage={handleCancelQuotedMessage}
              isSendMessageLoading={isSendMessageLoading}
              messages={messages}
              // Messenger props
              handleMessengerSendMessage={handleMessengerSendMessage}
              messengerSelectedQuotedMessage={messengerSelectedQuotedMessage}
              handleMessengerCancelQuotedMessage={handleMessengerCancelQuotedMessage}
              isMessengerSendMessageLoading={isMessengerSendMessageLoading}
              messengerMessages={messengerMessages}
              // Email props
              handleSendEmail={handleSendEmail}
              loginApiData={authDetails}
              emailListData={emailListData}
              isSendEmailLoading={isSendEmailLoading}
              // LiveChat props
              handleLiveChatMessageSend={handleLiveChatMessageSend}
              isLiveChatMessageLoader={isLiveChatMessageLoader}
              isSendLiveChatMessageLoader={isSendLiveChatMessageLoader}
              livechatMessages={livechatMessages}
            />
          </>
        ),
        details: hasConversation && (
          <ChatRoomSingle
            participant={filteredParticipants}
            handleUpdateConversation={handleUpdateConversation}
            selectedConversationId={selectedConversationId}
            isTicketListCall={isTicketListCall}
            handleAddTicket={handleAddTicket}
            selectedMessageList={selectedMessageList}
            onCloseMobile={onCloseMobileDetails}
          />
        ),
      }}
    />
  );
}
