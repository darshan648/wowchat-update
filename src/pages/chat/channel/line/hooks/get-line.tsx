import { toast } from 'sonner';
import { useRef, useState, useEffect, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useWebSocket } from 'src/contexts/websocket-context';
import { useMessageWindow } from 'src/pages/chat/hooks/use-message-window';
import { useSocketMessageHandler } from 'src/pages/chat/hooks/use-socket-message-handler';
import {
  logError,
  isAbortError,
  handleApiError,
  handleMediaUrlError,
  getChannelErrorMessage,
} from 'src/pages/chat/utils/error-handler';
import {
  useSendMessageMutation,
  useGetMediaUrlMutation,
  useGetMessageListMutation,
  useGetMessageDetailsMutation,
  useUpdateConversationMutation,
  useUpdateMessageMarkAsReadMutation,
} from 'src/pages/chat/slice/chatApi';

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
  setFileData: (file: any) => void;
  setSelectedTemplate: (template: any) => void;
  setConversations: (val: any) => void;
  conversations: any[];
  loginApiData: any;
}

export const useLineMessages = ({
  selectedConversationId,
  filteredParticipants,
  setSelectedConversationId,
  setFileData,
  setSelectedTemplate,
  conversations,
  setConversations,
  loginApiData,
}: UseChatMessagesProps) => {
  const [
    getMessageList,
    { data: messageListData, isLoading: isMessageListLoading, error: messageListError },
  ] = useGetMessageListMutation();
  const [sendMessage, { isLoading: isSendMessageLoading }] = useSendMessageMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();
  const [updateConversation] = useUpdateConversationMutation();
  const [getMessageDetails] = useGetMessageDetailsMutation();
  const [updateMessageMarkAsRead] = useUpdateMessageMarkAsReadMutation();
  const { t } = useTranslate('translation');
  const { subscribe, ws } = useWebSocket();

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // ✅ MEMORY FIX: Use message windowing (caps at 100 messages)
  const { messages, addMessage, updateMessage, hasMessage, setMessages } = useMessageWindow();

  // Event deduplication tracking
  const processedEventsRef = useRef(new Set<string>());

  // ✅ Track pending request to abort when conversation changes
  const pendingRequestRef = useRef<{ abort: () => void } | null>(null);

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [messageLoader, setMessageLoader] = useState(false);
  const [pinMessage, setPinMessage] = useState<any>();
  const [userAtBottom, setUserAtBottom] = useState(true);
  const [selectedQuotedMessage, setSelectedQuotedMessage] = useState(null);

  const fetchMessagesList = useCallback(
    async (pageNum: number) => {
      if (messageLoader) return undefined;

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
          return undefined;
        }

        if (!response?.list?.length) return undefined;

        setSelectedConversationId(filteredParticipants.id);
        const profileUrlCache = new Map(); // userId => final URL
        const profileUrlPromises = new Map(); // userId => Promise<string>

        const updatedMessages = await Promise.all(
          response.list.map(async (message: any) => {
            let updatedAttachments = [];

            // --- Process Attachments ---
            if (message?.MessageAttachment?.length) {
              updatedAttachments = await Promise.all(
                message.MessageAttachment.map(async (attachment: any) => {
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
              MessageAttachment: updatedAttachments,
              user: {
                ...message.user,
                ProfileURL: updateProfileUrl,
              },
            };
          })
        );

        setMessages((prev) => {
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
        return updatedMessages;
      } catch (err: any) {
        // Ignore abort errors when conversation changes
        if (isAbortError(err)) return undefined;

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
      return undefined;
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

      setMessages((prev) => {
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
          const updatedMessage = { ...message };

          // 1️⃣ Process attachments
          if (updatedMessage?.MessageAttachment?.length) {
            updatedMessage.MessageAttachment = await Promise.all(
              updatedMessage.MessageAttachment.map(async (attachment: any) => {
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

          // 2️⃣ Process user profile image
          if (updatedMessage?.user?.ProfileURL) {
            try {
              const { data: profileUrl } = await getMediaUrl({
                fileName: updatedMessage.user.ProfileURL,
              });
              updatedMessage.user = {
                ...updatedMessage.user,
                ProfileURL: profileUrl,
              };
            } catch {
              updatedMessage.user = {
                ...updatedMessage.user,
                ProfileURL: updatedMessage.user.ProfileURL, // 🔹 Explicitly keep original
              };
            }
          }

          return updatedMessage;
        })
      );

      setMessages((prev) =>
        prev.map((msg) =>
          processedMessages.some((newMsg) => newMsg.id === msg.id)
            ? { ...msg, ...processedMessages.find((newMsg) => newMsg.id === msg.id) }
            : msg
        )
      );
    },
    [getMediaUrl, setUserAtBottom]
  );
  const handleSendMessage = async (conversationId: string, messageData: any) => {
    setFileData(null);
    setSelectedTemplate(null);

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
          setMessages((prev) => {
            const exists = prev.some((msg) => msg.id === sentMsg.id);
            if (!exists) return [...prev, sentMsg];
            const existing = prev.find((msg) => msg.id === sentMsg.id);
            return [...prev, { ...existing, status: sentMsg.status }];
          });
        }
      } catch (err) {
        const errorMessage = getChannelErrorMessage('LINE', err);
        toast.error(errorMessage);
        logError(err, 'handleSendMessage', { conversationId, channelType: 'LINE' });
      }
    }
  };

  // ✅ Use common socket message handler instead of inline socket logic
  // Replaced ~70 lines of duplicate socket code (including processedEventsRef)
  useSocketMessageHandler({
    selectedConversationId,
    hasMessage,
    addMessage,
    updateMessage,
    onMarkAsRead: async (conversationId) => {
      await updateMessageMarkAsRead({ conversationId });
    },
    channelType: 'LINE',
  });

  // ✅ CONSOLIDATED: Single WebSocket subscription replacing LINE event
  useEffect(() => {
    // 1. Subscribe to conversation
    if (selectedConversationId && ws?.subscribeToConversation) {
      ws.subscribeToConversation(selectedConversationId);
    }

    return () => {
      if (selectedConversationId && ws?.unsubscribeFromConversation) {
        ws.unsubscribeFromConversation(selectedConversationId);
      }
    };
  }, [selectedConversationId, ws]);

  // Fetch messages when conversation changes
  useEffect(() => {
    let isCancelled = false;

    const fetchMessages = async () => {
      // Early return if no data, but cleanup will still run
      if (!filteredParticipants || filteredParticipants?.length === 0 || !selectedConversationId)
        return;
      if (isCancelled) return;

      if (
        messages.length === 0 ||
        (selectedConversationId && messages?.[0]?.conversationId !== selectedConversationId)
      ) {
        // ✅ Check if cancelled BEFORE clearing messages to prevent race condition
        if (isCancelled) return;

        setMessages([]);

        try {
          const fetchedMessages = await fetchMessagesList(1);

          if (
            !isCancelled &&
            fetchedMessages?.some(
              (msg: any) =>
                msg.messageType?.toLowerCase() === 'inbound' && msg.status?.toLowerCase() !== 'read'
            )
          ) {
            await updateMessageMarkAsRead({
              conversationId: selectedConversationId,
            });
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

    const findConversations = conversations?.find(
      (item: any) => item.id === selectedConversationId
    );

    if (findConversations?.channel?.channelType === 'LINE') {
      fetchMessages();
    }

    return () => {
      isCancelled = true;
      // Abort any pending request when conversation changes
      if (pendingRequestRef.current) {
        pendingRequestRef.current.abort();
        pendingRequestRef.current = null;
      }
    };
  }, [filteredParticipants, selectedConversationId]);

  const handlePinMessage: (id: string) => Promise<void> = async (id: string) => {
    const payload = {
      id: selectedConversationId,
      pinMessageId: id ?? null,
    };
    await updateConversation(payload)
      .unwrap()
      .then(async (res: any) => {
        const reponse = res?.data?.conversation;

        const getPinMessage = messages?.find((message: any) => message.id === id);

        setConversations((prev: any[]) =>
          prev.map((item: any) => {
            if (item.id === reponse.id) {
              return {
                ...item,
                pinMessageId: id ?? '',
              };
            }
            return item;
          })
        );
        setSelectedConversationId(reponse.id);
        setPinMessage(getPinMessage);
      })
      .catch((err: any) => {
        logError(err, 'handlePinMessage', {
          messageId: id,
          conversationId: selectedConversationId,
        });
        toast.error(t('FAILED_TO_PIN_MESSAGE'));
      });
  };

  useEffect(() => {
    const fetchPinMessage = async () => {
      if (filteredParticipants && filteredParticipants?.pinMessageId) {
        if (messages) {
          const findpinMessage = messages.find(
            (message: any) => message.id === filteredParticipants?.pinMessageId
          );

          if (findpinMessage) {
            setPinMessage(findpinMessage);
          } else {
            const payload = {
              id: filteredParticipants?.pinMessageId,
              channelType: filteredParticipants?.channel?.channelType,
            };
            try {
              const res = await getMessageDetails(payload).unwrap();
              setPinMessage(res.data.message);
            } catch (err: any) {
              logError(err, 'getMessageDetails', {
                pinMessageId: filteredParticipants?.pinMessageId,
              });
              console.error('Error fetching pin message details:', err);
            }
          }
        }
      } else {
        setPinMessage(null);
      }
    };

    fetchPinMessage();
  }, [messages, filteredParticipants]);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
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

  const handleQuotedMessage = (message: any) => {
    setSelectedQuotedMessage(message);
  };
  const handleCancelQuotedMessage = () => {
    setSelectedQuotedMessage(null);
  };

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
  }, [messages]);

  useEffect(() => {
    if (scrollContainerRef.current && userAtBottom) {
      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
      });
    }
  }, [messages]);

  return {
    messages,
    page,
    totalPage,
    fetchMessagesList,
    updateMessages,
    handleSendMessage,
    messageLoader,
    handlePinMessage,
    pinMessage,
    handleScroll,
    scrollContainerRef,
    userAtBottom,
    isMessageListLoading,
    setMessages,
    handleQuotedMessage,
    handleCancelQuotedMessage,
    selectedQuotedMessage,
    isSendMessageLoading,
  };
};
