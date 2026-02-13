import { ChatViewUI } from './chat-view-ui';
import { useChatView } from './hooks/use-chat-view';

// ----------------------------------------------------------------------

export function ChatView() {
  const chatViewProps = useChatView();

  return <ChatViewUI {...chatViewProps} />;
}
