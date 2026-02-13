import { memo } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { Checkbox } from '@mui/material';
import Avatar from '@mui/material/Avatar';

import { getMessage } from 'src/pages/chat/utils/get-message';

import { ChatMessageBody } from '../../../components/shared/message/chat-message-body';
import { ChatMessageAction } from '../../../components/shared/message/chat-message-action';
import { ChatQuotedMessage } from '../../../components/shared/message/chat-quoted-message';

// ----------------------------------------------------------------------

type Props = {
  message: any;
  participants: any;
  onOpenLightbox: (value: string) => void;
  handleSelectedMessage: (id: string) => void;
  handlePinMessage: (id: string) => void;
  showCheckBox: boolean;
  pinMessageId: string;
  loginApiData: any;
  selectedMessages: any;
  handleQuotedMessage: (message: any) => void;
  isPrivateNoteR: boolean;
};

export const ChatMessageItem = memo(
  function ChatMessageItem({
    message,
    participants,
    onOpenLightbox,
    handleSelectedMessage,
    showCheckBox,
    handlePinMessage,
    pinMessageId,
    loginApiData,
    selectedMessages,
    handleQuotedMessage,
    isPrivateNoteR,
  }: Props) {
    const { me, senderDetails, attachments, updateMessage } = getMessage({
      message,
      participants,
      currentUserId: `${loginApiData?.id}`,
      loginApiData,
    });

    const { firstName, avatarUrl } = senderDetails;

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
          background: selectedMessages.includes(id)
            ? 'rgba(var(--palette-primary-darkChannel) / 0.05);'
            : 'inherit',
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
              {updateMessage?.quotedMessage && updateMessage?.quotedId ? (
                <ChatQuotedMessage
                  message={updateMessage}
                  me={me}
                  onOpenLightbox={onOpenLightbox}
                  pinMessageId={pinMessageId}
                  attachments={attachments}
                  loginApiData={loginApiData}
                  participants={participants}
                />
              ) : (
                <ChatMessageBody
                  message={updateMessage}
                  me={me}
                  onOpenLightbox={onOpenLightbox}
                  pinMessageId={pinMessageId}
                  attachments={attachments}
                />
              )}

              <ChatMessageAction
                message={updateMessage}
                me={me}
                showCheckBox={showCheckBox}
                pinMessageId={pinMessageId}
                isPrivateNote={isPrivateNoteR}
                handlePinMessage={handlePinMessage}
                handleQuotedMessage={handleQuotedMessage}
              />
              {showCheckBox && message.contentType === 'text' && (
                <Checkbox
                  name={id}
                  checked={selectedMessages.includes(id)}
                  onChange={() => handleChange()}
                />
              )}
            </Box>
          </Stack>
        </Box>
      </Box>
    );
  },
  (prevProps, nextProps) =>
    // Custom comparison function - return true if props are equal (skip re-render)
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.status === nextProps.message.status &&
    prevProps.message.text === nextProps.message.text &&
    prevProps.message.content === nextProps.message.content && // Check LINE content field
    prevProps.message.contentType === nextProps.message.contentType &&
    prevProps.showCheckBox === nextProps.showCheckBox &&
    prevProps.pinMessageId === nextProps.pinMessageId &&
    prevProps.isPrivateNoteR === nextProps.isPrivateNoteR &&
    prevProps.selectedMessages === nextProps.selectedMessages
);
