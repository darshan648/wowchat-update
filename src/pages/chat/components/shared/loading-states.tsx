import { EmailSkeleton, MessageSkeleton } from 'src/components/skelaton-loader';

import CallSkeleton from '../../channel/call/components/call-skeleton';

// Loading state for message-based channels (WhatsApp, Messenger, LiveChat)
export function MessageLoadingState() {
  return <MessageSkeleton />;
}

// Loading state for email channels
export function EmailLoadingState() {
  return <EmailSkeleton />;
}

// Loading state for call/voice channels
export function CallLoadingState() {
  return <CallSkeleton />;
}
