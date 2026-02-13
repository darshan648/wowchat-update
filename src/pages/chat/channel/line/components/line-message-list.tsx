import type { Slide, SlideImage, SlideVideo } from 'yet-another-react-lightbox';

import { flushSync } from 'react-dom';
import { useMemo, useState, useEffect, useCallback } from 'react';

import { Box, Tooltip, Skeleton, IconButton, Typography } from '@mui/material';

import { useMessagePagination } from 'src/pages/chat/hooks/use-message-pagination';
import { truncateText, markdownToHtml } from 'src/pages/chat/utils/text-formatting';
import { LoadMoreButton } from 'src/pages/chat/components/shared/message/load-more-button';

import { Iconify } from 'src/components/iconify';
import { SafeHTML } from 'src/components/safe-html';
import { Lightbox, useLightBox } from 'src/components/lightbox';

import { LineMessageItem } from './line-message-item';

type Props = {
  loading: boolean;
  messages: any[];
  participants: any;
  showCheckBox: boolean;
  handlePinMessage: (id: string) => void;
  pinMessage?: any;
  fileData: any;
  handleCancelMedia: () => void;
  handleScroll: (event: any) => void;
  scrollContainerRef: any;
  loginApiData: any;
  handleQuotedMessage: (message: any) => void;
  isSendMessageLoading: boolean;
  handleSelectedMessageTicket: (message: any) => void;
  handleResetMessageList: () => void;
};

export function LineMessageList({
  messages = [],
  participants,
  loading,
  showCheckBox,
  handlePinMessage,
  pinMessage,
  fileData,
  handleCancelMedia,
  handleScroll,
  scrollContainerRef,
  loginApiData,
  handleQuotedMessage,
  isSendMessageLoading,
  handleSelectedMessageTicket,
  handleResetMessageList,
}: Props) {
  const [selectedMessage, setSelectedMessage] = useState<string[]>([]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, []);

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

  const slides: Slide[] = messages
    ?.filter((message) => message?.MessageAttachment?.length > 0)
    ?.map((message) => {
      const attachment = message?.MessageAttachment[0];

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

  const handleSelectedMessage = useCallback(
    (message: any) => {
      // Batch state updates for better performance
      flushSync(() => {
        handleSelectedMessageTicket(message);
        setSelectedMessage((prev) =>
          prev.includes(message?.id)
            ? prev.filter((msgId) => msgId !== message?.id)
            : [...prev, message?.id]
        );
      });
    },
    [handleSelectedMessageTicket]
  );

  const onOpenLightbox = useCallback(
    (value: string) => {
      lightbox.onOpen(value);
    },
    [lightbox]
  );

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

  useEffect(() => {
    if (!showCheckBox) {
      setSelectedMessage([]);
      handleSelectedMessageTicket(null);
      handleResetMessageList();
    }
  }, [showCheckBox]);

  // Combined scroll handler
  const combinedScrollHandler = useCallback(
    (event: any) => {
      handleScroll(event);
      handlePaginationScroll(event);
    },
    [handleScroll, handlePaginationScroll]
  );

  return (
    <>
      {pinMessage && (
        <Box
          sx={{
            bgcolor: (theme) => (theme.palette.mode === 'light' ? 'primary.lighter' : 'grey.800'),
            px: 2,
            py: 1,
            display: 'flex',
            alignItems: 'center',
            border: (theme) => `1px solid ${theme.palette.divider}`,
          }}
        >
          <IconButton
            size="small"
            onClick={() => handlePinMessage('')}
            sx={{ mr: 1, color: 'text.secondary' }}
          >
            <Iconify icon="mynaui:pin-solid" width={14} />
          </IconButton>

          <Tooltip
            title={
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
                  wordWrap: 'break-word',
                  whiteSpace: 'pre-line',
                  overflowWrap: 'break-word',
                }}
              >
                <SafeHTML
                  html={
                    pinMessage.contentType === 'image'
                      ? 'image'
                      : markdownToHtml(truncateText(pinMessage?.text, 150))
                  }
                />
              </Typography>
            }
            placement="bottom"
            arrow
          >
            <Typography
              variant="body2"
              sx={{
                fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
                wordWrap: 'break-word',
                whiteSpace: 'pre-line',
                overflowWrap: 'break-word',
                cursor: 'pointer',
              }}
            >
              <SafeHTML
                html={
                  pinMessage.contentType === 'image'
                    ? 'image'
                    : markdownToHtml(truncateText(pinMessage?.text, 60))
                }
              />
            </Typography>
          </Tooltip>
        </Box>
      )}
      <Box
        ref={scrollContainerRef}
        sx={{ px: 3, pt: 5, pb: 3, flex: 1, height: '100%', overflowY: 'auto' }}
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

        {visibleMessages.map((message: any, index: number) => (
          <LineMessageItem
            key={message.id}
            message={message}
            participants={participants}
            onOpenLightbox={onOpenLightbox}
            handleSelectedMessage={handleSelectedMessage}
            showCheckBox={showCheckBox}
            handlePinMessage={handlePinMessage}
            pinMessageId={pinMessage?.id || ''}
            loginApiData={loginApiData}
            selectedMessages={selectedMessage}
            handleQuotedMessage={handleQuotedMessage}
          />
        ))}

        {isSendMessageLoading && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              px: 2,
              py: 1,
              mr: 2,
            }}
          >
            <Box
              sx={{
                minWidth: 80,
                maxWidth: 320,
                bgcolor: 'grey.100',
                p: 1.5,
                borderRadius: 2,
                borderTopRightRadius: 0,
                width: 'fit-content',
              }}
            >
              <Skeleton variant="text" sx={{ width: 200, height: 18, maxWidth: '100%' }} />
              <Skeleton variant="text" sx={{ width: 140, height: 18, maxWidth: '100%', mt: 1 }} />
              <Skeleton variant="text" sx={{ width: 140, height: 18, maxWidth: '100%', mt: 1 }} />
            </Box>
          </Box>
        )}
      </Box>

      <Lightbox
        slides={slides}
        open={lightbox.open}
        close={lightbox.onClose}
        index={lightbox.selected}
      />
    </>
  );
}
