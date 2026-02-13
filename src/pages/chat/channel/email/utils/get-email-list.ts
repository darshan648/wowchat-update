// ----------------------------------------------------------------------

import { getDisplayName } from 'src/pages/chat/utils/get-nav-item';
import { markdownToHtml } from 'src/pages/chat/utils/text-formatting';

type Props = {
  message: any;
  participants: any;
  loginApiData: any;
  emailListData: any;
};

export function getEmailList({ message, participants, loginApiData, emailListData }: Props) {
  const isCurrentUser = message.messageType === 'OUTBOUND';

  const senderDetails = isCurrentUser
    ? {
        avatarUrl:
          message?.user?.ProfileURL ||
          loginApiData?.ProfileURL ||
          loginApiData?.firstName ||
          'Unknown',
        firstName:
          message.userId === loginApiData.id
            ? 'You'
            : `${message.user?.firstName} ${message.user?.lastName}`,
      }
    : {
        avatarUrl: participants?.contact?.ProfileURL || participants?.contact?.firstName,
        firstName:
          getDisplayName(
            participants?.channel,
            participants?.contact,
            participants,
            () => 'CHANNEL'
          ).split(' ')?.[0] || 'Unknown',
      };

  const hasImage = message.contentType === 'image';
  const attachments: any[] =
    message?.emailAttachments && message?.emailAttachments?.length > 0
      ? message?.emailAttachments
      : message?.attachments && message?.attachments?.length > 0
        ? message?.attachments
        : [];

  const updateMessage = {
    ...message,
    text: message?.text ? markdownToHtml(message.text) : '',
    ...(message.quotedMessage &&
      message?.quotedId && {
        quotedMessage: {
          ...message?.quotedMessage,
          senderName:
            loginApiData.id === message?.quotedMessage.senderId
              ? 'You'
              : getDisplayName(
                  participants?.channel,
                  participants?.contact,
                  participants,
                  () => 'CHANNEL'
                ),
        },
      }),
  };

  return { hasImage, me: isCurrentUser, senderDetails, attachments, updateMessage };
}
