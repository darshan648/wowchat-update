import { Box, Tooltip, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

type Props = {
  message: any;
  me: boolean;
  pinMessageId: string;
  handlePinMessage: (id: string) => void;
  showCheckBox: boolean;
  handleQuotedMessage: (message: any) => void;
  participants: any;
};

export function ChatMessengerAction({
  message,
  me,
  pinMessageId,
  showCheckBox,
  handlePinMessage,
  handleQuotedMessage,
  participants,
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
      {participants?.channel?.channelType === 'LINE' && (
        <IconButton size="small" onClick={() => handleQuotedMessage(message)}>
          <Tooltip title={t('REPLY')} placement="bottom" arrow>
            <Iconify icon="solar:reply-bold" width={16} />
          </Tooltip>
        </IconButton>
      )}

      {message && message?.MessageAttachment?.length === 0 && message.templateStructure === '' && (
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
}
