import { Box, Stack, Tooltip, useTheme, Typography } from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { getDisplayName } from 'src/pages/chat/utils/get-nav-item';
import { truncateText } from 'src/pages/chat/utils/text-formatting';

import { Iconify } from 'src/components/iconify';

import { ChatMessageBody } from './chat-message-body';
import { ChatQuotedMessageBody } from './chat-quoted-message-body';

type Props = {
  message: any;
  me: boolean;
  onOpenLightbox: (value: string) => void;
  pinMessageId: string;
  attachments: any;
  loginApiData: any;
  participants: any;
};

export function ChatQuotedMessage({
  message,
  me,
  onOpenLightbox,
  pinMessageId,
  attachments,
  loginApiData,
  participants,
}: Props) {
  const theme = useTheme();
  const { quotedMessage, createdAt, id, status, errorReason } = message;

  const getUserDisplayName = (updateMessage: any, loginUserDetails: any, userdata: any) => {
    if (
      updateMessage?.quotedMessage?.userId &&
      updateMessage?.quotedMessage?.userId === loginUserDetails?.id
    ) {
      return { fullName: 'You', showTooltip: false };
    }
    const displayName = getDisplayName(
      userdata?.channel,
      userdata?.contact,
      userdata,
      () => 'CHANNEL'
    );

    const fullName = truncateText(quotedMessage?.senderName, 15) || displayName;

    const showTooltip = fullName?.length > 15;
    return { fullName, showTooltip };
  };

  // ✅ Extract fullName & showTooltip here
  const { fullName, showTooltip } = getUserDisplayName(message, loginApiData, participants);

  return (
    <Stack
      sx={{
        p: 0.7,
        minWidth: 80,
        maxWidth: 360,
        borderRadius: 1,
        bgcolor: me ? 'primary.lighter' : 'background.neutral',
        color: me ? 'grey.800' : 'text.primary',
      }}
      spacing={0.5}
    >
      {/* Quoted message block */}
      {quotedMessage && (
        <Box sx={{ position: 'relative', mb: 0.5 }}>
          {/* Background Layer */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: 1,
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              zIndex: 0,
            }}
          />

          {/* Foreground Box */}
          <Box
            sx={{
              borderLeft: `3px solid ${theme.palette.primary.main}`,
              pl: 1,
              px: 0.5,
              mb: 0.5,
              bgcolor: me ? 'theme.palette.primary.light' : 'background.neutral',
              borderRadius: 1,
              maxHeight: 120,
              overflow: 'hidden',
            }}
          >
            <Tooltip title={showTooltip ? fullName : ''}>
              <Typography
                variant="caption"
                fontWeight="bold"
                color="text.secondary"
                sx={{ my: 0.5 }}
              >
                {truncateText(fullName, 15)}
              </Typography>
            </Tooltip>

            <ChatQuotedMessageBody message={quotedMessage} me={me} />
          </Box>
        </Box>
      )}

      {/* Main message */}
      <ChatMessageBody
        message={message}
        me={me}
        onOpenLightbox={onOpenLightbox}
        pinMessageId={pinMessageId}
        attachments={attachments}
        isData={false}
      />

      {/* Footer */}
      <Box sx={{ mt: 0.1, alignItems: 'center', display: 'flex', justifyContent: 'flex-end' }}>
        <Tooltip
          title={convertUTCToLocal(createdAt).date + ' ' + convertUTCToLocal(createdAt).time}
        >
          <Typography noWrap variant="caption" sx={{ color: 'text.disabled', mr: me ? 0.5 : '0' }}>
            {convertUTCToLocal(createdAt).time}
          </Typography>
        </Tooltip>

        {pinMessageId === id && (
          <Iconify icon="mynaui:pin-solid" width={14} sx={{ color: 'text.disabled' }} />
        )}

        {me &&
          status &&
          (status?.toLocaleLowerCase() === 'failed' ? (
            <Tooltip title={errorReason}>
              <span>
                <Iconify
                  icon="mdi:alert-circle-outline"
                  width={20}
                  sx={{
                    color: 'error.main',
                    cursor: 'pointer',
                  }}
                />
              </span>
            </Tooltip>
          ) : (
            <Iconify
              icon={
                status.toLocaleLowerCase() === 'delivered'
                  ? 'solar:check-read-linear'
                  : ['pending', 'sent'].includes(status.toLocaleLowerCase())
                    ? 'ic-baseline-check'
                    : 'solar:check-read-linear'
              }
              width={20}
              sx={{
                color:
                  status.toLocaleLowerCase() === 'delivered'
                    ? 'text.disabled'
                    : ['pending', 'sent'].includes(status.toLocaleLowerCase())
                      ? 'text.disabled'
                      : '#2B8DEA',
              }}
            />
          ))}

        {me && !status && (
          <Iconify icon="mdi-clock-outline" width={20} sx={{ color: 'text.disabled' }} />
        )}
      </Box>
    </Stack>
  );
}
