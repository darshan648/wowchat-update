// ----------------------------------------------------------------------

import { getDisplayName } from './get-nav-item';

type Props = {
  currentUserId: string;
  message: any;
  participants: any;
  loginApiData: any;
};

const getFullName = (user: any) => {
  const first = user?.firstName || '';
  const last = user?.lastName || '';
  return (first + ' ' + last).trim() || 'Unknown';
};

function getQuotedSenderName(loginApiData: any, message: any, participants: any): string {
  const quotedSenderId =
    message?.quotedMessage?.senderId ||
    message?.quotedMessage?.userId ||
    message?.quotedMessage?.contactId;
  const messageType = message?.messageType;

  // Case 1: If the quoted sender is the logged-in user
  if (quotedSenderId === loginApiData?.id) {
    return 'You';
  }

  // Case 2: If the quoted sender is the participant's contact
  if (quotedSenderId === participants?.contact?.id) {
    return getDisplayName(
      participants?.channel,
      participants?.contact,
      participants,
      () => 'CHANNEL'
    );
  }

  // Case 3: If the message is inbound, use the full name from quoted user
  if (messageType === 'INBOUND') {
    return getFullName(message?.quotedMessage?.user);
  }

  // Case 4: If the message is outbound, use full name from quoted user (unless it's you, already handled above)
  if (messageType === 'OUTBOUND') {
    return getFullName(message?.quotedMessage?.user);
  }

  // Fallback
  return 'Unknown';
}

export function getMessage({ message, participants, currentUserId, loginApiData }: Props) {
  const isCurrentUser = message.messageType === 'OUTBOUND' || message.messageType === 'PRIVATE';

  const senderDetails = isCurrentUser
    ? {
        avatarUrl:
          loginApiData?.id === message?.userId
            ? loginApiData?.ProfileURL || loginApiData?.firstName || ''
            : message?.user?.ProfileURL || getFullName(message?.user),
        firstName: message?.userId === loginApiData?.id ? 'You' : getFullName(message?.user),
      }
    : {
        avatarUrl:
          participants?.contact?.ProfileURL ||
          participants?.contact?.firstName ||
          participants?.contact?.lastName ||
          '',
        firstName:
          getDisplayName(
            participants?.channel,
            participants?.contact,
            participants,
            () => 'CHANNEL'
          ).split(' ')?.[0] || 'Unknown',
      };

  const hasImage = message.contentType === 'image';

  // Handle LINE attachments - LINE uses 'attachments' array, others use 'MessageAttachment'
  const attachments: any[] =
    message?.MessageAttachment && message?.MessageAttachment?.length > 0
      ? message?.MessageAttachment
      : message?.attachments && message?.attachments?.length > 0
        ? message?.attachments
        : [];

  const markdownToHtml = (text: string) => {
    if (!text) return '';
    return text
      .replace(/\*(.*?)\*/g, '<b>$1</b>')
      .replace(/_(.*?)_/g, '<i>$1</i>')
      .replace(/~(.*?)~/g, '<s>$1</s>');
  };

  // Handle LINE message content - LINE uses 'content' field, others use 'text'
  const messageText = message?.text || message?.content || '';

  const quotedId = message?.quotedId || message?.metadata?.quotedId;

  const updateMessage = {
    ...message,
    text: messageText ? markdownToHtml(messageText) : '',
    content: messageText, // Preserve original content for LINE
    quotedId,
    sendStructure: message?.metadata?.template?.components
      ? JSON.stringify(message.metadata.template.components)
      : message?.sendStructure,
    templateStructure: message?.metadata?.template?.extraData
      ? JSON.stringify(message.metadata.template.extraData)
      : message?.templateStructure,
    ...(message.quotedMessage &&
      quotedId && {
        quotedMessage: {
          ...message?.quotedMessage,
          text: message?.quotedMessage?.content
            ? markdownToHtml(message?.quotedMessage?.content)
            : '',
          senderName: getQuotedSenderName(loginApiData, message, participants),
        },
      }),
    isPrivate: !!message?.isPrivate || !!message?.metadata?.isPrivate,
  };

  return { hasImage, me: isCurrentUser, senderDetails, attachments, updateMessage };
}
