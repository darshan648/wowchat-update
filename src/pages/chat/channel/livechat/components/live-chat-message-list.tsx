import type { Slide, SlideImage, SlideVideo } from 'yet-another-react-lightbox';

import { flushSync } from 'react-dom';
import { useMemo, useState, useEffect, useCallback } from 'react';

import { Box, Typography } from '@mui/material';

import { useMessagePagination } from 'src/pages/chat/hooks/use-message-pagination';
import { LoadMoreButton } from 'src/pages/chat/components/shared/message/load-more-button';

import { useLightBox } from 'src/components/lightbox';
import { SendMessageSkeleton } from 'src/components/skelaton-loader';

import { LiveChatMessageItem } from './live-chat-message-body';

type Props = {
  loading: boolean;
  messages: any[];
  participants: any;
  handleScroll: (event: any) => void;
  scrollContainerRef: any;
  loginApiData: any;
  isSendMessageLoading: boolean;
  showCheckBox: boolean;
  handleSelectedMessageTicket: (message: any) => void;
  handleResetMessageList: () => void;
};

export function LiveChatMessageList({
  messages = [],
  participants,
  loading,
  handleScroll,
  scrollContainerRef,
  loginApiData,
  isSendMessageLoading,
  showCheckBox,
  handleSelectedMessageTicket,
  handleResetMessageList,
}: Props) {
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, []);

  const slides: Slide[] = messages
    ?.filter((message) => message?.attachments?.length > 0)
    ?.map((message) => {
      const attachment = message?.attachments[0];

      if (message.contentType.startsWith('video')) {
        return {
          type: 'video',
          sources: [{ src: attachment?.fileUrl, type: 'video/mp4' }],
          autoPlay: true,
          controls: true,
          loop: true,
          muted: true,
        } as SlideVideo;
      }

      return { src: attachment?.fileUrl } as SlideImage;
    });

  const lightbox = useLightBox(slides);

  useEffect(() => {
    if (!loading && scrollContainerRef.current) {
      const previousScrollHeight = scrollContainerRef.current.scrollHeight;

      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          const newScrollHeight = scrollContainerRef.current.scrollHeight;
          scrollContainerRef.current.scrollTop += newScrollHeight - previousScrollHeight;
        }
      });
    }
  }, [messages, loading, scrollContainerRef]);

  useEffect(() => {
    if (isSendMessageLoading && scrollContainerRef.current) {
      const scrollContainer = scrollContainerRef.current;

      requestAnimationFrame(() => {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      });
    }
  }, [isSendMessageLoading, scrollContainerRef]);

  const [selectedMessage, setSelectedMessage] = useState<string[]>([]);

  const handleSelectedMessage = useCallback(
    (message: any) => {
      // Batch state updates for better performance
      flushSync(() => {
        handleSelectedMessageTicket(message);
        setSelectedMessage((prev: any) =>
          prev.includes(message?.id)
            ? prev.filter((msgId: any) => msgId !== message?.id)
            : [...prev, message?.id]
        );
      });
    },
    [handleSelectedMessageTicket]
  );

  useEffect(() => {
    if (!showCheckBox) {
      setSelectedMessage([]);
      handleSelectedMessageTicket(null);
      handleResetMessageList();
    }
  }, [showCheckBox]);

  // Sort and deduplicate messages
  const sortedMessages = useMemo(
    () =>
      [...messages].reduce((uniqueMessages, message) => {
        if (!uniqueMessages.some((m: any) => m.id === message.id)) {
          uniqueMessages.push(message);
        }
        return uniqueMessages;
      }, [] as any[]),
    [messages]
  );

  // Pagination with auto-load on scroll
  const {
    visibleMessages,
    loadMore,
    hasMore,
    currentPage,
    totalPages,
    isLoading,
    handleScroll: handlePaginationScroll,
  } = useMessagePagination({
    messages: sortedMessages,
    pageSize: 50,
  });

  // Combined scroll handler
  const combinedScrollHandler = useCallback(
    (event: any) => {
      handleScroll(event);
      handlePaginationScroll(event);
    },
    [handleScroll, handlePaginationScroll]
  );

  return (
    <Box
      ref={scrollContainerRef}
      sx={{
        flex: 1,
        height: '100%',
        overflowY: 'auto',
        px: { xs: 0, sm: 3 },
        py: { xs: 1, sm: 3 },
        pb: { xs: 2, sm: 3 },
      }}
      onScroll={combinedScrollHandler}
    >
      {/* Load More Button */}
      <LoadMoreButton
        onLoadMore={loadMore}
        hasMore={hasMore}
        loading={isLoading}
        currentPage={currentPage}
        totalPages={totalPages}
      />

      {visibleMessages.map((message: any, index: number, arr: any[]) => {
        const prevMsg = arr[index - 1];
        const currentDate = new Date(message.createdAt);
        const prevDate = prevMsg ? new Date(prevMsg.createdAt) : null;

        const showDateDivider = !prevDate || currentDate.toDateString() !== prevDate.toDateString();

        const getDateLabel = (date: Date) => {
          const today = new Date();
          const yesterday = new Date();
          yesterday.setDate(today.getDate() - 1);

          if (date.toDateString() === today.toDateString()) return 'Today';
          if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

          return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          });
        };

        const dateLabel = getDateLabel(currentDate);
        return (
          <Box key={message.id}>
            {showDateDivider && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  my: 2,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    bgcolor: (theme) => (theme.palette.mode === 'light' ? 'grey.300' : 'grey.600'),
                    color: 'text.primary',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                  }}
                >
                  {dateLabel}
                </Typography>
              </Box>
            )}

            <LiveChatMessageItem
              key={message.id}
              message={message}
              participants={participants}
              loginApiData={loginApiData}
              handleSelectedMessage={handleSelectedMessage}
              showCheckBox={showCheckBox}
              selectedMessages={selectedMessage}
            />
          </Box>
        );
      })}

      {isSendMessageLoading && <SendMessageSkeleton />}
    </Box>
  );
}
