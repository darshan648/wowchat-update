import { toast } from 'sonner';
import { useRef, useState, useEffect, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useWebSocket } from 'src/contexts/websocket-context';
import { useMessageWindow } from 'src/pages/chat/hooks/use-message-window';
import { useSocketMessageHandler } from 'src/pages/chat/hooks/use-socket-message-handler';
import {
  useGetMediaUrlMutation,
  useSendMessageMutation,
  useGetMessageListMutation,
} from 'src/pages/chat/slice/chatApi';
import {
  isAbortError,
  handleApiError,
  logError,
  getChannelErrorMessage,
  handleMediaUrlError,
} from 'src/pages/chat/utils/error-handler';

interface IChatMessage {
  id: string;
  conversationId: string;
  createdAt: string;
  status?: string;
  MessageAttachment?: any[];
  [key: string]: any;
}

interface UseChatMessagesProps {
  selectedConversationId: string | null;
  filteredParticipants: any;
  setSelectedConversationId: (id: string) => void;
  setConversations: (val: any) => void;
  conversations: any[];
  loginApiData: any;
}

export const useLiveChat = ({
  selectedConversationId,
  filteredParticipants,
  setSelectedConversationId,
  conversations,
  setConversations,
  loginApiData,
}: UseChatMessagesProps) => {
  const { t } = useTranslate('translation');
  const { subscribe, ws } = useWebSocket();

  const [sendMessage, { isLoading: isSendLiveChatMessageLoader }] = useSendMessageMutation();

  // ✅ MEMORY FIX: Use message windowing (caps at 100 messages)
  const {
    messages: livechatMessages,
    addMessage,
    updateMessage,
    hasMessage,
    setMessages: setLivechatMessages,
  } = useMessageWindow();

  const [getMediaUrl] = useGetMediaUrlMutation();
  const [
    getMessageList,
    { data: messageListData, isLoading: isLiveChatMessageLoader, error: messageListError },
  ] = useGetMessageListMutation();

  const handleLiveChatMessageSend = async (conversationId: string, messageData: IChatMessage) => {
    if (conversationId === selectedConversationId && messageData) {
      try {
        const payload = {
          ...messageData,
          channelId: filteredParticipants?.channelId,
          channelType: filteredParticipants?.channel?.channelType,
        };
        // ✅ sendMessage now returns the message directly via transformResponse
        const sentMsg = await sendMessage(payload).unwrap();
        if (sentMsg?.conversationId === selectedConversationId) {
          setLivechatMessages((prev) => {
            const exists = prev.some((msg) => msg.id === sentMsg.id);
            if (!exists) return [...prev, sentMsg];
            const existing = prev.find((msg) => msg.id === sentMsg.id);
            return [...prev, { ...existing, status: sentMsg.status }];
          });
        }
      } catch (err: any) {
        const errorMessage = getChannelErrorMessage('LIVE_CHAT', err);
        toast.error(errorMessage);
        logError(err, 'handleLiveChatMessageSend', { conversationId, channelType: 'LIVE_CHAT' });
      }
    }
  };
  // =========================================================================

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [messageLoader, setMessageLoader] = useState(false);
  const [userAtBottom, setUserAtBottom] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // ✅ Track pending request to abort when conversation changes
  const pendingRequestRef = useRef<{ abort: () => void } | null>(null);

  const fetchMessagesList = useCallback(
    async (pageNum: number) => {
      if (messageLoader) return;

      // Abort previous request if still pending
      if (pendingRequestRef.current) {
        pendingRequestRef.current.abort();
        pendingRequestRef.current = null;
      }

      // Store current conversation ID to check if it changed during API call
      const currentConversationId = selectedConversationId;

      setMessageLoader(true);

      try {
        const defaultFilter = {
          filters: [
            { fieldname: 'conversationId', search: selectedConversationId },
            { fieldname: 'createdAt', sort: 1 },
          ],
          globalSearch: '',
          limit: 10,
          page: pageNum,
          channelType: filteredParticipants?.channel?.channelType,
        };

        // Store the request so we can abort it later
        const request = getMessageList(defaultFilter);
        pendingRequestRef.current = request;

        const response = await request.unwrap();

        // Clear the pending request ref after completion
        pendingRequestRef.current = null;

        // Check if conversation changed during API call - ignore stale response
        if (currentConversationId !== selectedConversationId) {
          return;
        }

        if (!response?.list?.length) return;

        setSelectedConversationId(filteredParticipants.id);
        const profileUrlCache = new Map(); // userId => final URL
        const profileUrlPromises = new Map(); // userId => Promise<string>

        const updatedMessages = await Promise.all(
          response.list.map(async (message: any) => {
            let updatedAttachments = [];

            // --- Process Attachments ---
            if (message?.attachments?.length) {
              updatedAttachments = await Promise.all(
                message.attachments.map(async (attachment: any) => {
                  if (!attachment.fileUrl) return attachment;
                  try {
                    const { data: fileUrl } = await getMediaUrl({ fileName: attachment.fileUrl });
                    return { ...attachment, fileUrl };
                  } catch (err) {
                    handleMediaUrlError(err, attachment.fileUrl);
                    return attachment;
                  }
                })
              );
            }

            // --- Get User Profile URL ---
            const userId = String(message.userId);
            let updateProfileUrl = '';

            if (userId === String(loginApiData.id)) {
              updateProfileUrl = loginApiData.ProfileURL;
            } else if (profileUrlCache.has(userId)) {
              updateProfileUrl = profileUrlCache.get(userId)!;
            } else {
              // If not cached, check if another promise is in progress
              let profileUrlPromise = profileUrlPromises.get(userId);

              if (!profileUrlPromise) {
                profileUrlPromise = (async () => {
                  const rawProfile = message.user?.ProfileURL;
                  if (!rawProfile) return '';

                  try {
                    if (rawProfile.startsWith('http')) {
                      return rawProfile;
                    }
                    const { data: fileUrl } = await getMediaUrl({ fileName: rawProfile });
                    return fileUrl;
                  } catch {
                    return rawProfile;
                  }
                })();

                profileUrlPromises.set(userId, profileUrlPromise);
              }

              updateProfileUrl = await profileUrlPromise;
              profileUrlCache.set(userId, updateProfileUrl);
            }

            return {
              ...message,
              attachments: updatedAttachments,
              user: {
                ...message.user,
                ProfileURL: updateProfileUrl,
              },
            };
          })
        );

        setLivechatMessages((prev) => {
          const mergedMessages = [...prev, ...updatedMessages].reduce((acc, message) => {
            if (!acc.some((m: any) => m.id === message.id)) {
              acc.push(message);
            }
            return acc;
          }, [] as any[]);

          return mergedMessages.sort(
            (a: { createdAt: string }, b: { createdAt: string }) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        });

        setPage(pageNum);
        setTotalPage(response?.totalPages);
      } catch (err: any) {
        // Ignore abort errors when conversation changes
        if (isAbortError(err)) return;

        const errorMessage = handleApiError(err, 'fetchMessagesList');
        if (errorMessage) {
          toast.error(errorMessage);
        }
        logError(err, 'fetchMessagesList', {
          conversationId: selectedConversationId,
          page: pageNum,
        });
      } finally {
        setMessageLoader(false);
      }
    },
    [
      messageLoader,
      selectedConversationId,
      filteredParticipants,
      getMessageList,
      getMediaUrl,
      setSelectedConversationId,
    ]
  );

  const updateMessages = useCallback(
    async (payload: any) => {
      if (!payload) return;
      setUserAtBottom(true);

      setLivechatMessages((prev) => {
        if (prev[0]?.conversationId !== payload.conversationId) return prev;

        const newMessages = Array.isArray(payload) ? payload : [payload];
        const updatedMessages = prev.map((msg) =>
          newMessages.some((newMsg) => newMsg.id === msg.id)
            ? { ...msg, ...newMessages.find((newMsg) => newMsg.id === msg.id) }
            : msg
        );

        const newUnique = newMessages.filter((msg) => !prev.some((m) => m.id === msg.id));
        return [...updatedMessages, ...newUnique];
      });

      const processedMessages = await Promise.all(
        (Array.isArray(payload) ? payload : [payload]).map(async (message: any) => {
          if (!message?.attachments?.length) return message;

          const updatedAttachments = await Promise.all(
            message.attachments.map(async (attachment: any) => {
              if (!attachment.fileUrl) return attachment;
              try {
                const { data: fileUrl } = await getMediaUrl({ fileName: attachment.fileUrl });
                return { ...attachment, fileUrl };
              } catch (err) {
                handleMediaUrlError(err, attachment.fileUrl);
                return attachment;
              }
            })
          );

          return { ...message, attachments: updatedAttachments };
        })
      );

      setLivechatMessages((prev) =>
        prev.map((msg) =>
          processedMessages.some((newMsg) => newMsg.id === msg.id)
            ? { ...msg, ...processedMessages.find((newMsg) => newMsg.id === msg.id) }
            : msg
        )
      );
    },
    [getMediaUrl, setUserAtBottom]
  );

  useEffect(() => {
    let isCancelled = false;

    const fetchMessages = async () => {
      // Early return if no data, but cleanup will still run
      if (!filteredParticipants || filteredParticipants?.length === 0 || !selectedConversationId)
        return;
      if (isCancelled) return;

      if (
        livechatMessages.length === 0 ||
        (selectedConversationId && livechatMessages?.[0]?.conversationId !== selectedConversationId)
      ) {
        setLivechatMessages([]);

        try {
          await fetchMessagesList(1);

          // ✅ Mark conversation as read via Socket (No API support for LiveChat)
          if (!isCancelled && filteredParticipants?.unreadCount > 0) {
            if (ws?.markConversationAsRead) {
              ws.markConversationAsRead(selectedConversationId);
            }
          }
        } catch (error: any) {
          // Ignore abort errors when conversation changes
          if (isAbortError(error)) return;

          const errorMessage = handleApiError(error, 'fetchMessages');
          if (errorMessage) {
            toast.error(errorMessage);
          }
          logError(error, 'fetchMessages', { conversationId: selectedConversationId });
        }
      }
    };

    if (filteredParticipants?.channel?.channelType === 'LIVE_CHAT') {
      fetchMessages();
    }

    // eslint-disable-next-line consistent-return
    return () => {
      isCancelled = true;
      // Abort any pending request when conversation changes
      if (pendingRequestRef.current) {
        pendingRequestRef.current.abort();
        pendingRequestRef.current = null;
      }
    };
  }, [filteredParticipants, selectedConversationId]);

  const handleLiveChatScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const container = event.currentTarget;
    if (!container || messageLoader || page >= totalPage) return;

    const { scrollTop, scrollHeight, clientHeight } = container;

    setUserAtBottom(scrollHeight - (scrollTop + clientHeight) < 10);

    if (scrollTop <= 0) {
      const prevHeight = scrollHeight;

      fetchMessagesList(page + 1).then(() => {
        requestAnimationFrame(() => {
          if (container) {
            const newScrollHeight = container.scrollHeight;
            container.scrollTop = newScrollHeight - prevHeight;
          }
        });
      });
    }
  };

  // ✅ MIGRATED: WebSocket subscription for LIVECHAT_UPSERT -> message.new
  // ✅ Use common socket message handler instead of inline socket logic
  // Replaced ~50 lines of duplicate socket code (including processedEventsRef)
  // LiveChat doesn't have mark-as-read functionality, so no onMarkAsRead callback
  const isLiveChat = filteredParticipants?.channel?.channelType === 'LIVE_CHAT';

  useSocketMessageHandler({
    selectedConversationId: isLiveChat ? selectedConversationId : null,
    hasMessage,
    addMessage,
    updateMessage,
    onMarkAsRead: async (conversationId) => {
      // Mark as read via socket (No API for LiveChat)
      if (ws?.markConversationAsRead) {
        ws.markConversationAsRead(conversationId);
      }
    },
    channelType: 'LIVECHAT',
  });

  useEffect(() => {
    // 1. Subscribe to conversation
    if (isLiveChat && selectedConversationId && ws?.subscribeToConversation) {
      ws.subscribeToConversation(selectedConversationId);
    }

    return () => {
      if (isLiveChat && selectedConversationId && ws?.unsubscribeFromConversation) {
        ws.unsubscribeFromConversation(selectedConversationId);
      }
    };
  }, [selectedConversationId, ws, isLiveChat]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const prevScrollHeight = container.scrollHeight;

      requestAnimationFrame(() => {
        if (container) {
          const newScrollHeight = container.scrollHeight;
          container.scrollTop += newScrollHeight - prevScrollHeight;
        }
      });
    }
  }, [livechatMessages]);

  useEffect(() => {
    if (scrollContainerRef.current && userAtBottom) {
      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
      });
    }
  }, [livechatMessages]);
  // =========================================================================

  return {
    handleLiveChatMessageSend,
    handleLiveChatScroll,
    livechatMessages,
    isLiveChatMessageLoader,
    scrollContainerLiveChatRef: scrollContainerRef,
    isSendLiveChatMessageLoader,
  };
};
