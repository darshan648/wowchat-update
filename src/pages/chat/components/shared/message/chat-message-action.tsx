import { memo } from 'react';

import { Box, Tooltip, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

type Props = {
  message: any;
  me: boolean;
  pinMessageId: string;
  isPrivateNote: boolean;
  handlePinMessage: (id: string) => void;
  showCheckBox: boolean;
  handleQuotedMessage: (message: any) => void;
};

export const ChatMessageAction = memo(
  function ChatMessageAction({
    message,
    me,
    pinMessageId,
    showCheckBox,
    isPrivateNote,
    handlePinMessage,
    handleQuotedMessage,
  }: Props) {
    const { id } = message;
    const { t } = useTranslate('translation');

    return (
      <Box
        className="message-actions"
        sx={(theme) => ({
          pt: 0.5,
          right: showCheckBox ? '30px' : 0,
          opacity: 0,
          top: '100%',
          display: 'flex',
          position: 'absolute',
          transition: theme.transitions.create(['opacity'], {
            duration: theme.transitions.duration.shorter,
          }),
          ...(me && { left: showCheckBox ? '30px' : 0, right: 'unset' }),
        })}
      >
        {!isPrivateNote && (
          <IconButton size="small" onClick={() => handleQuotedMessage(message)}>
            <Tooltip title={t('REPLY')} placement="bottom" arrow>
              <Iconify icon="solar:reply-bold" width={16} />
            </Tooltip>
          </IconButton>
        )}

        {message && message?.attachments?.length === 0 &&  Object.keys(message.metadata || {}).length === 0 && (
          <IconButton
            size="small"
            onClick={() => handlePinMessage(pinMessageId === id ? '' : id)}
            disabled={pinMessageId && pinMessageId !== id ? true : false}
          >
            <Tooltip title={t('PIN_MESSAGE')} placement="bottom" arrow>
              {pinMessageId === id ? (
                <Iconify icon="ri:unpin-fill" width={16} />
              ) : (
                <Iconify icon="mynaui:pin-solid" width={16} />
              )}
            </Tooltip>
          </IconButton>
        )}
      </Box>
    );
  },
  (prev, next) =>
    prev.message.id === next.message.id &&
    prev.pinMessageId === next.pinMessageId &&
    prev.showCheckBox === next.showCheckBox &&
    prev.isPrivateNote === next.isPrivateNote
);
