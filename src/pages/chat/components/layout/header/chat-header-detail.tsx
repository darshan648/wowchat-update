import { ChatHeaderUI } from './chat-header-ui';
import { useChatHeader } from '../../hooks/use-chat-header';

import type { UseNavCollapseReturn } from '../../../hooks/use-collapse-nav';

// ----------------------------------------------------------------------

type Props = {
  loading: boolean;
  participants: any;
  collapseNav: UseNavCollapseReturn;
  selectMessageChat?: any;
  handleAddTicket: () => void;
  selectedMessageList?: any;
  showCheckBox?: boolean;
  handleDeleteConversation: (participants: any) => void;
  handleUpdateStatusConversation: (participants: any) => void;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  handleDeleteEmail: () => void;
  onBack?: () => void;
  onToggleMobileDetails?: () => void;
};

export function ChatHeaderDetail({
  collapseNav,
  participants,
  loading,
  selectMessageChat,
  updateConversationAssignee,
  handleAddTicket,
  selectedMessageList,
  showCheckBox,
  handleDeleteConversation,
  handleUpdateStatusConversation,
  handleDeleteEmail,
  onBack,
  onToggleMobileDetails,
}: Props) {
  const chatHeaderProps = useChatHeader({
    participants,
    collapseNav,
    selectMessageChat,
    updateConversationAssignee,
    handleAddTicket,
    selectedMessageList,
    handleDeleteEmail,
  });

  return (
    <ChatHeaderUI
      loading={loading}
      participants={participants}
      selectMessageChat={selectMessageChat}
      selectedMessageList={selectedMessageList}
      showCheckBox={showCheckBox}
      handleDeleteConversation={handleDeleteConversation}
      handleUpdateStatusConversation={handleUpdateStatusConversation}
      handleAddTicket={handleAddTicket}
      onBack={onBack}
      onToggleMobileDetails={onToggleMobileDetails}
      {...chatHeaderProps}
    />
  );
}
