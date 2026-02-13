import { useEffect, useRef } from 'react';

import { useWebSocket } from 'src/contexts/websocket-context';

/**
 * Configuration for socket message handler
 */
export interface UseSocketMessageHandlerConfig {
  /** Currently selected conversation ID */
  selectedConversationId: string | null;

  /** Check if message already exists in local state */
  hasMessage: (messageId: string) => boolean;

  /** Add new message to local state */
  addMessage: (message: any) => void;

  /** Update existing message in local state */
  updateMessage: (messageId: string, updates: any) => void;

  /** Optional: Custom mark-as-read handler (channel-specific) */
  onMarkAsRead?: (conversationId: string) => Promise<void>;

  /** Optional: Channel type for logging/debugging */
  channelType?: string;
}

/**
 * Common hook for handling message socket events across all channels
 *
 * Features:
 * - Automatic conversation subscription/unsubscription
 * - message.new event handling with deduplication
 * - Automatic mark-as-read for inbound messages (configurable)
 * - Message add/update logic
 *
 * @example
 * ```tsx
 * useSocketMessageHandler({
 *   selectedConversationId,
 *   hasMessage: (id) => messages.some(m => m.id === id),
 *   addMessage: (msg) => setMessages(prev => [...prev, msg]),
 *   updateMessage: (id, updates) => setMessages(prev =>
 *     prev.map(m => m.id === id ? { ...m, ...updates } : m)
 *   ),
 *   onMarkAsRead: async (convId) => {
 *     await updateMessageMarkAsRead({ conversationId: convId });
 *   },
 *   channelType: 'WHATSAPP'
 * });
 * ```
 */
export const useSocketMessageHandler = ({
  selectedConversationId,
  hasMessage,
  addMessage,
  updateMessage,
  onMarkAsRead,
  channelType = 'UNKNOWN',
}: UseSocketMessageHandlerConfig) => {
  const { subscribe } = useWebSocket();
  const processedEventsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!selectedConversationId) {
      // Clear processed events when no conversation selected
      processedEventsRef.current.clear();
      return undefined;
    }

    console.log(`🔌 [${channelType}] Subscribing to conversation:`, selectedConversationId);

    // Subscribe to message.new events
    const unsubscribe = subscribe('message.new', async (event: any) => {
      // Event deduplication
      // ⚠️ CAUTION: Do NOT use message.id as the event deduplication key, or updates to the same message will be ignored!
      const eventId = event.eventId;

      if (eventId && processedEventsRef.current.has(eventId)) {
        console.log(`⏭️ [${channelType}] Skipping duplicate event:`, eventId);
        return;
      }
      if (eventId) {
        processedEventsRef.current.add(eventId);
      }

      const message = event.message || event;
      const messageConversationId =
        event.conversationId || message.conversationId || message.conversation_id;

      // Only process messages for the selected conversation
      if (messageConversationId !== selectedConversationId) {
        console.log(
          `⏭️ [${channelType}] Message for different conversation:`,
          messageConversationId
        );
        return;
      }

      console.log(`📩 [${channelType}] Processing message:`, message.id);

      // Add or update message
      if (hasMessage(message.id)) {
        console.log(`🔄 [${channelType}] Updating existing message:`, message.id);
        updateMessage(message.id, message);
      } else {
        console.log(`➕ [${channelType}] Adding new message:`, message.id);
        addMessage(message);
      }

      // Mark as read for inbound messages (if handler provided)
      if (onMarkAsRead && message.direction === 'INBOUND') {
        try {
          console.log(`👁️ [${channelType}] Marking conversation as read:`, selectedConversationId);
          await onMarkAsRead(selectedConversationId);
        } catch (error) {
          console.error(`❌ [${channelType}] Failed to mark as read:`, error);
        }
      }
    });

    // Subscribe to message.status events
    const unsubscribeStatus = subscribe('message.status', (event: any) => {
      console.log(`📝 [${channelType}] Message status update received:`, event);
      const messageId = event.id || event.messageId;
      const status = event.status;

      if (messageId && hasMessage(messageId)) {
        console.log(`🔄 [${channelType}] Updating message status:`, messageId, status);
        updateMessage(messageId, { status });
      }
    });

    // Cleanup function
    return () => {
      console.log(`🔌 [${channelType}] Unsubscribing from conversation:`, selectedConversationId);
      unsubscribe();
      unsubscribeStatus();
      processedEventsRef.current.clear();
    };
  }, [
    selectedConversationId,
    subscribe,
    hasMessage,
    addMessage,
    updateMessage,
    onMarkAsRead,
    channelType,
  ]);
};
