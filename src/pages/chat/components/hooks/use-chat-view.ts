import { useDispatch } from 'react-redux';

import { useAppSelector } from 'src/hook/hooks';

import { useChatUI } from '../../hooks/use-chat-ui';
import { useChannelList } from '../../hooks/get-channel';
import { useChatMessages } from '../../hooks/get-message';
import { setIsPrivateNoteR } from '../../slice/chatSlice';
import { useAuthDetails } from '../../hooks/get-authdetails';
import { useGetMediaUrlMutation } from '../../slice/chatApi';
import { useEmail } from '../../channel/email/hooks/get-email';
import { useCallList } from '../../channel/call/hooks/get-call';
import { useConversations } from '../../hooks/get-conversation';
import { useChatUtilities } from '../../hooks/get-template-file';
import { useChatSelection } from '../../hooks/use-chat-selection';
import { useLiveChat } from '../../channel/livechat/hooks/get-livechat';
import { useChatMessenger } from '../../channel/messenger/hooks/get-messenger';

// ----------------------------------------------------------------------

export function useChatView() {
  const dispatch = useDispatch();

  // New hooks
  const {
    mobileDetailsOpen,
    setMobileDetailsOpen,
    sendDisable,
    setSendDisable,
    selectMessageChat,
    isNavMini,
    navVars,
    roomNav,
    conversationsNav,
    onToggleNav,
    onCloseMobileDetails,
    onToggleMobileDetails,
  } = useChatUI();

  const { selectedConversationId, setSelectedConversationId, handleBack } = useChatSelection();

  const [getMediaUrl] = useGetMediaUrlMutation();

  const { loginApiData } = useAppSelector((state: any) => state.auth);

  // =====================================login details====================================
  const { authDetails } = useAuthDetails();

  // =====================================file data , template , selected variable====================================
  const {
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
  } = useChatUtilities();

  // =====================================Channel====================================
  const {
    channelList,
    chatPannelList,
    handleScrollPannel,
    handlePannelClick,
    selectedChannelName,
    paths,
    scrollChannelRef,
  } = useChannelList({ setSelectedConversationId, handleCancelTemplate, handleCancelMedia });

  // =====================================conversations====================================

  const {
    conversations,
    handleScrollConveration,
    handleSearchContactsVal,
    handleAddConversation,
    newConversationMenu,
    setConversations,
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
  } = useConversations({
    loginApiData,
    paths,
    channelList,
    selectedChannelName,
    setSelectedConversationId,
    selectedConversationId,
    setFileData,
    setSelectedTemplate,
    selectMessageChat,
  });

  // ========================================Whatapp messages=================================
  const {
    messages,
    handleSendMessage,
    handlePinMessage,
    pinMessage,
    handleScroll,
    scrollContainerRef,
    isMessageListLoading,
    setMessages,
    handleQuotedMessage,
    handleCancelQuotedMessage,
    selectedQuotedMessage,
    isSendMessageLoading,
  } = useChatMessages({
    conversations,
    setConversations,
    selectedConversationId,
    filteredParticipants: filteredParticipants || null,
    setSelectedConversationId,
    setFileData,
    setSelectedTemplate,
    loginApiData: authDetails,
  });

  // =======================calls==================================================
  const { calls, handleCallScroll, setCalls, isCallListLoading } = useCallList({
    messages,
    conversations,
    selectedConversationId,
    filteredParticipants: filteredParticipants || null,
  });

  // ================================Email=========================================
  const {
    handleSendEmail,
    emailListData,
    handleScrollEmail,
    isEmailListLoading,
    isSendEmailLoading,
    handleDeleteEmail,
    scrollEmailContainerRef,
  } = useEmail({
    selectedConversationId,
    filteredParticipants: filteredParticipants || null,
    conversations,
    loginApiData,
    messages,
  });
  // ==========================================Livechat===============================================================
  const {
    handleLiveChatMessageSend,
    handleLiveChatScroll,
    livechatMessages,
    isLiveChatMessageLoader,
    scrollContainerLiveChatRef,
    isSendLiveChatMessageLoader,
  } = useLiveChat({
    conversations,
    setConversations,
    selectedConversationId,
    filteredParticipants: filteredParticipants || null,
    setSelectedConversationId,
    loginApiData: authDetails,
  });
  // ==========================================MESSENGER===============================================================

  const {
    messages: messengerMessages,
    handleSendMessage: handleMessengerSendMessage,
    handleScroll: handleMessengerScroll,
    setMessages: setMessagengersMsg,
    scrollContainerRef: messengerScrollContainerRef,
    isMessageListLoading: isMessengerMessageListLoading,
    handleQuotedMessage: handleMessengerQuotedMessage,
    handleCancelQuotedMessage: handleMessengerCancelQuotedMessage,
    selectedQuotedMessage: messengerSelectedQuotedMessage,
    isSendMessageLoading: isMessengerSendMessageLoading,
  } = useChatMessenger({
    conversations,
    setConversations,
    selectedConversationId,
    filteredParticipants: filteredParticipants || null,
    setSelectedConversationId,
    setFileData,
    setSelectedTemplate,
    loginApiData: authDetails,
  });

  const handleClickConversation = async (conversationId: string) => {
    setSelectedConversationId((prevId) => {
      if (prevId === conversationId) return prevId;
      setMessagengersMsg([]);
      setMessages([]);
      setCalls([]);
      setFileData(null);
      setSelectedTemplate(null);
      handleCancelQuotedMessage();
      selectMessageChat.onFalse();
      dispatch(setIsPrivateNoteR(false));
      return conversationId;
    });
  };

  return {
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
  };
}
