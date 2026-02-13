import { toast } from 'sonner';
import { useRef, useState, useEffect, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useWebSocket } from 'src/contexts/websocket-context';
import { useMessageWindow } from 'src/pages/chat/hooks/use-message-window';
import { useSocketMessageHandler } from 'src/pages/chat/hooks/use-socket-message-handler';
import { useSendEmailMutation, useGetEmailListMutation } from 'src/pages/chat/slice/chatApi';
import {
  logError,
  isAbortError,
  handleApiError,
  getChannelErrorMessage,
} from 'src/pages/chat/utils/error-handler';

interface UseEmailListParams {
  selectedConversationId: string | null;
  filteredParticipants?: any;
  loginApiData: any;
  conversations: any[];
  messages: any;
}

export const useEmail = ({
  selectedConversationId,
  filteredParticipants,
  conversations,
  loginApiData,
  messages,
}: UseEmailListParams) => {
  const { t } = useTranslate('translation');
  const { subscribe, ws } = useWebSocket();

  const [
    getEmailList,
    { data: emailListData, isLoading: isEmailListLoading, error: emailListError },
  ] = useGetEmailListMutation();

  const [sendEmail, { isLoading: isSendEmailLoading }] = useSendEmailMutation();

  // ✅ MEMORY FIX: Use message windowing (caps at 100 messages)
  const {
    messages: emails,
    addMessage,
    updateMessage,
    hasMessage,
    setMessages: setEmails,
  } = useMessageWindow();

  // Event deduplication tracking
  const processedEventsRef = useRef(new Set<string>());
  const [emailPage, setEmailPage] = useState(1);
  const [totalEmailPages, setTotalEmailPages] = useState(1);
  const [isFetchingEmails, setIsFetchingEmails] = useState(false);
  const [userAtBottom, setUserAtBottom] = useState(true);
  const scrollEmailContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Message deduplication tracking
  const messageIdsRef = useRef(new Set<string>());

  // ✅ Track pending request to abort when conversation changes
  const pendingRequestRef = useRef<{ abort: () => void } | null>(null);

  const scrollToBottom = () => {
    const container = scrollEmailContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  };

  const handleSendEmail = async (conversationId: string, data: any) => {
    if (conversationId !== selectedConversationId || !data) return;

    try {
      const conversation = conversations.find((c: any) => c.id === conversationId);

      const payload = {
        ...data,
        channelType:
          conversation?.channel?.channelType ||
          filteredParticipants?.channel?.channelType ||
          'EMAIL',
        channelId:
          conversation?.channelId ||
          conversation?.channel?.id ||
          filteredParticipants?.channel?.id ||
          filteredParticipants?.channelId ||
          null,
      };

      const res = await sendEmail(payload).unwrap();
      const sentMsg = res?.data?.email || res?.data;

      if (sentMsg?.conversationId === selectedConversationId) {
        setEmails((prev) => {
          const exists = prev.some((msg) => msg.id === sentMsg.id);
          const updatedEmails = exists
            ? prev.map((msg) => (msg.id === sentMsg.id ? { ...msg, status: sentMsg.status } : msg))
            : [...prev, sentMsg];

          return updatedEmails.sort(
            (a: { createdAt: string }, b: { createdAt: string }) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        });

        setTimeout(scrollToBottom, 100);
      }
    } catch (err: any) {
      const errorMessage = getChannelErrorMessage('EMAIL', err);
      toast.error(errorMessage);
      logError(err, 'handleSendEmail', { conversationId, channelType: 'EMAIL' });
    }
  };

  const fetchEmailList = useCallback(
    async (pageNum: number) => {
      if (isFetchingEmails || !selectedConversationId) return;

      // Abort previous request if still pending
      if (pendingRequestRef.current) {
        pendingRequestRef.current.abort();
        pendingRequestRef.current = null;
      }

      // Store current conversation ID to check if it changed during API call
      const currentConversationId = selectedConversationId;

      setIsFetchingEmails(true);

      try {
        const filterPayload = {
          filters: [
            { fieldname: 'conversationId', search: selectedConversationId },
            { fieldname: 'createdAt', sort: 1 },
          ],
          globalSearch: '',
          page: pageNum,
          channelType: filteredParticipants?.channel?.channelType,
          limit: 10,
        };

        // Store the request so we can abort it later
        const request = getEmailList(filterPayload);
        pendingRequestRef.current = request;

        const response = await request.unwrap();

        // Clear the pending request ref after completion
        pendingRequestRef.current = null;

        // Check if conversation changed during API call - ignore stale response
        if (currentConversationId !== selectedConversationId) {
          return;
        }

        if (!response?.list?.length) return;

        setEmails((prev) => {
          const merged = [...response.list, ...prev].reduce((acc, email) => {
            if (!acc.some((e: { id: string }) => e.id === email.id)) acc.push(email);
            return acc;
          }, [] as any[]);

          return merged.sort(
            (a: { createdAt: string }, b: { createdAt: string }) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        });

        setEmailPage(pageNum);
        setTotalEmailPages(response.totalPages);
      } catch (err: any) {
        // Ignore abort errors when conversation changes
        if (isAbortError(err)) return;

        const errorMessage = handleApiError(err, 'fetchEmailList');
        if (errorMessage) {
          toast.error(errorMessage);
        }
        logError(err, 'fetchEmailList', { conversationId: selectedConversationId, page: pageNum });
      } finally {
        setIsFetchingEmails(false);
      }
    },
    [selectedConversationId, filteredParticipants, isFetchingEmails, getEmailList]
  );

  const updateEmails = useCallback(
    (payload: any) => {
      if (!payload) return;
      setUserAtBottom(true);

      setEmails((prev) => {
        if (prev[0]?.conversationId !== payload.conversationId) return prev;

        const newEmails = Array.isArray(payload) ? payload : [payload];
        const updated = prev.map((email) =>
          newEmails.some((newEmail) => newEmail.id === email.id)
            ? { ...email, ...newEmails.find((newEmail) => newEmail.id === email.id) }
            : email
        );
        const uniqueNew = newEmails.filter((email) => !prev.some((e) => e.id === email.id));

        return [...updated, ...uniqueNew].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      });

      setTimeout(scrollToBottom, 100);
    },
    [scrollEmailContainerRef]
  );

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const container = event.currentTarget as HTMLDivElement;
    if (!container || isFetchingEmails || emailPage >= totalEmailPages) return;

    const { scrollTop, scrollHeight, clientHeight } = container;

    if (scrollTop <= 0) {
      const prevScrollHeight = container.scrollHeight;
      fetchEmailList(emailPage + 1).then(() => {
        requestAnimationFrame(() => {
          if (container) {
            const newScrollHeight = container.scrollHeight;
            container.scrollTop = newScrollHeight - prevScrollHeight;
          }
          return;
        });
      });
    }

    setUserAtBottom(scrollHeight - (scrollTop + clientHeight) < 10);
  };

  useEffect(() => {
    let isCancelled = false;

    const fetchEmail = async () => {
      // Early return if no data, but cleanup will still run
      if (!filteredParticipants || filteredParticipants?.length === 0 || !selectedConversationId)
        return;
      if (isCancelled) return;

      if (
        emails.length === 0 ||
        (selectedConversationId && emails?.[0]?.conversationId !== selectedConversationId)
      ) {
        // ✅ Check if cancelled BEFORE clearing emails to prevent race condition
        if (isCancelled) return;

        setEmails([]);
        setEmailPage(1);

        try {
          await fetchEmailList(1);

          // ✅ Mark conversation as read via Socket (No API support for Email)
          if (!isCancelled && filteredParticipants?.unreadCount > 0) {
            if (ws?.markConversationAsRead) {
              ws.markConversationAsRead(selectedConversationId);
            }
          }
        } catch (error: any) {
          // Ignore abort errors when conversation changes
          if (isAbortError(error)) return;

          const errorMessage = handleApiError(error, 'fetchEmail');
          if (errorMessage) {
            toast.error(errorMessage);
          }
          logError(error, 'fetchEmail', { conversationId: selectedConversationId });
        }
      }
    };

    if (filteredParticipants?.channel?.channelType === 'EMAIL') {
      fetchEmail();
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

  // ✅ MIGRATED: WebSocket subscription for EMAIL_UPSERT -> message.new
  // ✅ Use common socket message handler instead of inline socket logic
  // Replaced ~50 lines of duplicate socket code (including processedEventsRef)
  // Email doesn't have mark-as-read functionality, so no onMarkAsRead callback
  const isEmail = filteredParticipants?.channel?.channelType === 'EMAIL';

  useSocketMessageHandler({
    selectedConversationId: isEmail ? selectedConversationId : null,
    hasMessage,
    addMessage,
    updateMessage,
    onMarkAsRead: async (conversationId) => {
      // Mark as read via socket (No API for Email)
      if (ws?.markConversationAsRead) {
        ws.markConversationAsRead(conversationId);
      }
    },
    channelType: 'EMAIL',
  });

  useEffect(() => {
    if (scrollEmailContainerRef.current && userAtBottom) {
      scrollToBottom();
    }
  }, [emails, userAtBottom]);

  useEffect(() => {
    scrollToBottom();
  }, [filteredParticipants, selectedConversationId]);

  const handleDeleteEmail = () => {
    setEmails([]);
  };

  return {
    handleSendEmail,
    emailListData: emails,
    isFetchingEmails,
    isSendEmailLoading,
    emailPage,
    totalEmailPages,
    isEmailListLoading,
    handleScrollEmail: handleScroll,
    handleDeleteEmail,
    scrollEmailContainerRef,
  };
};
