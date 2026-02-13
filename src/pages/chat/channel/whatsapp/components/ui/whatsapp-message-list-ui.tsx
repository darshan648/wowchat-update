import { useMemo, useCallback } from 'react';

import { Box, Tooltip, useTheme, IconButton, Typography } from '@mui/material';

import { useMessagePagination } from 'src/pages/chat/hooks/use-message-pagination';
import { truncateText, markdownToHtml } from 'src/pages/chat/utils/text-formatting';
import { LoadMoreButton } from 'src/pages/chat/components/shared/message/load-more-button';
import { MessageDateDivider } from 'src/pages/chat/components/shared/message/message-date-divider';

import { Iconify } from 'src/components/iconify';
import { Lightbox } from 'src/components/lightbox';
import { SafeHTML } from 'src/components/safe-html';
import { SendMessageSkeleton } from 'src/components/skelaton-loader';

import { ChatMessageItem } from '../chat-message-item';

// ----------------------------------------------------------------------

interface WhatsAppMessageListUIProps {
  messages: any[];
  participants: any;
  showCheckBox: boolean;
  handlePinMessage: (id: string) => void;
  pinMessage?: any;
  handleScroll: (event: any) => void;
  scrollContainerRef: any;
  loginApiData: any;
  handleQuotedMessage: (message: any) => void;
  isSendMessageLoading: boolean;
  // From hook
  selectedMessage: string[];
  slides: any[];
  lightbox: any;
  isPrivateNoteR: boolean;
  handleSelectedMessage: (message: any) => void;
  onOpenLightbox: (value: string) => void;
}

export function WhatsAppMessageListUI({
  messages = [],
  participants,
  showCheckBox,
  handlePinMessage,
  pinMessage,
  handleScroll,
  scrollContainerRef,
  loginApiData,
  handleQuotedMessage,
  isSendMessageLoading,
  selectedMessage,
  slides,
  lightbox,
  isPrivateNoteR,
  handleSelectedMessage,
  onOpenLightbox,
}: WhatsAppMessageListUIProps) {
  const theme = useTheme();

  // Sort and deduplicate messages
  const sortedMessages = useMemo(
    () =>
      [...messages]
        .reduce((uniqueMessages, message) => {
          if (!uniqueMessages.some((m: any) => m.id === message.id)) {
            uniqueMessages.push(message);
          }
          return uniqueMessages;
        }, [] as any[])
        .sort(
          (a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        ),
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
      handleScroll(event); // Original scroll handler
      handlePaginationScroll(event); // Pagination scroll handler
    },
    [handleScroll, handlePaginationScroll]
  );

  return (
    <>
      {pinMessage && (
        <Box
          sx={{
            bgcolor: theme.palette.mode === 'light' ? 'primary.lighter' : 'grey.800',
            px: 2,
            py: 1,
            display: 'flex',
            alignItems: 'center',
            border: `1px solid ${theme.palette.divider}`,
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
                    : markdownToHtml(truncateText(pinMessage?.content, 60))
                }
              />
            </Typography>
          </Tooltip>
        </Box>
      )}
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

          const showDateDivider =
            !prevDate || currentDate.toDateString() !== prevDate.toDateString();

          return (
            <Box key={message.id}>
              {showDateDivider && <MessageDateDivider date={currentDate} />}

              <ChatMessageItem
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
                isPrivateNoteR={isPrivateNoteR}
              />
            </Box>
          );
        })}

        {isSendMessageLoading && <SendMessageSkeleton />}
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
