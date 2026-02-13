import { memo } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import { alpha, Tooltip, Checkbox, useTheme, Typography } from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';
import { getMessage } from 'src/pages/chat/utils/get-message';
import { linkify, getDirection } from 'src/pages/chat/utils/text-formatting';

import { Iconify } from 'src/components/iconify';
import { SafeHTML } from 'src/components/safe-html';

// ----------------------------------------------------------------------

type Props = {
  message: any;
  participants: any;
  loginApiData: any;
  selectedMessages: any;
  showCheckBox: boolean;
  handleSelectedMessage: (id: string) => void;
};

export const LiveChatMessageItem = memo(
  function LiveChatMessageItem({
    message,
    participants,
    loginApiData,
    handleSelectedMessage,
    showCheckBox,
    selectedMessages,
  }: Props) {
    const { t } = useTranslate('translation');
    const theme = useTheme();

    const { me, senderDetails, updateMessage } = getMessage({
      message,
      participants,
      currentUserId: `${loginApiData?.id}`,
      loginApiData,
    });

    const { avatarUrl } = senderDetails;
    const { id } = message;

    const handleChange = () => {
      handleSelectedMessage(message);
    };
    return (
      <Box
        sx={{
          mb: 0.5,
          display: 'flex',
          justifyContent: me ? 'flex-end' : 'flex-start',
          background: 'inherit',
          p: 0.5,
          borderRadius: 0.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-end',
            flexDirection: me ? 'row-reverse' : 'row',
          }}
        >
          <Box>
            <Avatar
              alt={avatarUrl}
              src={avatarUrl}
              sx={{
                width: 28,
                height: 28,
                mr: 1,
                ml: 0.4,
                border: 1,
                borderColor: 'grey.500',
                padding: '1px',
                img: {
                  objectFit: 'cover',
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                },
              }}
            />
          </Box>
          <Stack alignItems={me ? 'flex-end' : 'flex-start'}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                position: 'relative',
                flexDirection: me ? 'row-reverse' : 'row',
                '&:hover': { '& .message-actions': { opacity: 1 } },
              }}
            >
              <Stack
                sx={{
                  p: 1,
                  pb: 0.3,
                  minWidth: 80,
                  maxWidth: { xs: '75vw', md: 320 },
                  borderRadius: 1,
                  typography: 'body2',
                  bgcolor: 'background.neutral',
                  ...(me && {
                    color: 'grey.800',
                    bgcolor: updateMessage.isPrivate
                      ? alpha(theme.palette.warning.main, 0.35)
                      : 'primary.lighter',
                  }),
                }}
              >
                <Typography
                  variant="body2"
                  dir={getDirection(updateMessage.text)}
                  sx={{
                    fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
                    wordWrap: 'break-word',
                    whiteSpace: 'pre-line',
                    overflowWrap: 'break-word',
                  }}
                >
                  <SafeHTML html={linkify(updateMessage.text)} />
                </Typography>

                <Box
                  sx={{
                    mt: 0.1,
                    alignItems: 'center',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 0.5,
                  }}
                >
                  <Tooltip
                    title={
                      convertUTCToLocal(message.createdAt).date +
                      ' ' +
                      convertUTCToLocal(message.createdAt).time
                    }
                  >
                    <Typography
                      noWrap
                      variant="caption"
                      sx={{ color: 'text.disabled', mr: me ? 0.5 : '0' }}
                    >
                      {convertUTCToLocal(message.createdAt).time}
                    </Typography>
                  </Tooltip>

                  {updateMessage.isPrivate && (
                    <Tooltip title={t('PRIVATE_NOTE')}>
                      <Iconify
                        icon="material-symbols:lock-outline"
                        width={14}
                        sx={{ color: theme.palette.grey[500] }}
                      />
                    </Tooltip>
                  )}
                </Box>
              </Stack>
            </Box>
          </Stack>
          {showCheckBox && message.contentType === 'text' && (
            <Checkbox
              name={id}
              checked={selectedMessages.includes(id)}
              onChange={() => handleChange()}
            />
          )}
        </Box>
      </Box>
    );
  },
  (prev, next) =>
    prev.message.id === next.message.id &&
    prev.message.text === next.message.text &&
    prev.showCheckBox === next.showCheckBox &&
    prev.selectedMessages === next.selectedMessages
);
