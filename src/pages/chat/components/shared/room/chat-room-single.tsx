import { memo } from 'react';

import { ChatRoomSingleUI } from './chat-room-single-ui';
import { useChatRoomSingle } from '../../hooks/use-chat-room-single';

// ----------------------------------------------------------------------

type Props = {
  participant: any;
  handleUpdateConversation: (id: string, key: string, value: any) => void;
  selectedConversationId?: string | null;
  isTicketListCall?: boolean;
  selectedMessageList?: any;
  handleAddTicket?: () => void;
  onCloseMobile?: () => void;
};

export const ChatRoomSingle = memo(function ChatRoomSingle(props: Props) {
  const chatRoomProps = useChatRoomSingle(props);

  return <ChatRoomSingleUI {...props} {...chatRoomProps} />;
});
