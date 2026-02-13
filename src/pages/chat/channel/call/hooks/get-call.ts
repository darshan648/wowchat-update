import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';

import { useGetCallListMutation } from 'src/pages/chat/slice/chatApi';
import { isAbortError, handleApiError, logError } from 'src/pages/chat/utils/error-handler';

interface UseCallListParams {
  selectedConversationId: string | null;
  filteredParticipants?: any;
  messages: any[];
  conversations: any[];
}

export const useCallList = ({
  selectedConversationId,
  filteredParticipants,
  messages,
  conversations,
}: UseCallListParams) => {
  const [getCallList, { data: callListData, isLoading: isCallListLoading, error: callListError }] =
    useGetCallListMutation();

  const [calls, setCalls] = useState<any[]>([]);
  const [callsPage, setCallsPage] = useState(1);
  const [totalCallsPage, setTotalCallsPage] = useState(1);
  const [isFetchingCalls, setIsFetchingCalls] = useState(false);

  const fetchCallList = useCallback(
    async (pageNum: number) => {
      if (isFetchingCalls) return;
      setIsFetchingCalls(true);

      try {
        const defaultFilter = {
          filters: [
            { fieldname: 'conversationId', search: selectedConversationId },
            { fieldname: 'createdAt', sort: 1 },
          ],
          globalSearch: '',
          page: pageNum,
          channelType: filteredParticipants?.channel?.channelType,
        };

        const response = await getCallList(defaultFilter).unwrap();

        if (!response?.list?.length) return;

        setCalls((prev) => {
          const mergedMessages = [...prev, ...(response?.list ?? [])].reduce((acc, message) => {
            if (!acc.some((m: any) => m.id === message.id)) {
              acc.push(message);
            }
            return acc;
          }, [] as any[]);

          return mergedMessages;
        });

        setCallsPage(pageNum);
        setTotalCallsPage(response.totalPages);
      } catch (err: any) {
        if (isAbortError(err)) return;

        const errorMessage = handleApiError(err, 'fetchCallList');
        if (errorMessage) {
          toast.error(errorMessage);
        }
        logError(err, 'fetchCallList', { conversationId: selectedConversationId, page: pageNum });
      } finally {
        setIsFetchingCalls(false);
      }
    },
    [getCallList, selectedConversationId, filteredParticipants, isFetchingCalls]
  );

  const handleCallScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (callsPage >= totalCallsPage) return;
    if (scrollTop + clientHeight >= scrollHeight - 1) {
      fetchCallList(callsPage + 1);
    }
  };

  useEffect(() => {
    let isCancelled = false;

    const fetchCall = async () => {
      // Early return if no data, but cleanup will still run
      if (!filteredParticipants || filteredParticipants?.length === 0 || !selectedConversationId)
        return;
      if (isCancelled) return;

      if (messages?.[0]?.conversationId !== selectedConversationId && selectedConversationId) {
        // ✅ Check if cancelled BEFORE clearing calls to prevent race condition
        if (isCancelled) return;

        setCalls([]);
        await fetchCallList(1);
      }
    };

    const findConversations = conversations?.find(
      (item: any) => item.id === selectedConversationId
    );

    if (findConversations?.channel?.channelType === 'VOICE') {
      fetchCall();
    }

    return () => {
      isCancelled = true;
    };
  }, [filteredParticipants, selectedConversationId]);

  return {
    calls,
    setCalls,
    fetchCallList,
    handleCallScroll,
    callsPage,
    totalCallsPage,
    isFetchingCalls,
    isCallListLoading,
  };
};
