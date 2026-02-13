import { useRef, useState, useEffect, useCallback } from 'react';

/**
 * Message Windowing Hook
 *
 * Purpose: Prevent unbounded message array growth by maintaining a sliding window
 *
 * Features:
 * - Caps messages at MAX_MESSAGES (default: 100)
 * - Automatic cleanup when threshold exceeded
 * - Message deduplication via Set
 * - Maintains chronological order
 *
 * Memory Impact:
 * - Before: Unlimited growth (can reach 100K+ messages)
 * - After: Capped at 100 messages (~200KB max)
 */

const MAX_MESSAGES = 100;
const CLEANUP_THRESHOLD = 150; // Trigger cleanup when this many messages

interface Message {
  id: string;
  conversationId: string;
  createdAt: string;
  [key: string]: any;
}

export const useMessageWindow = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const messageIdsRef = useRef(new Set<string>());

  /**
   * Add message to window with deduplication
   * Automatically cleans up old messages if threshold exceeded
   */
  const addMessage = useCallback((message: Message) => {
    // Check for duplicate
    if (messageIdsRef.current.has(message.id)) {
      // Update existing message
      setMessages((prev) => prev.map((m) => (m.id === message.id ? message : m)));
      return;
    }

    // Add new message
    messageIdsRef.current.add(message.id);
    setMessages((prev) => {
      const updated = [...prev, message].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      // Cleanup old messages if threshold exceeded
      if (updated.length > CLEANUP_THRESHOLD) {
        const toRemove = updated.slice(0, updated.length - MAX_MESSAGES);
        toRemove.forEach((m) => messageIdsRef.current.delete(m.id));

        console.log(
          `🧹 Message Window: Cleaned up ${toRemove.length} old messages (${updated.length} → ${MAX_MESSAGES})`
        );

        return updated.slice(-MAX_MESSAGES);
      }

      return updated;
    });
  }, []);

  /**
   * Add multiple messages at once (for initial load)
   */
  const addMessages = useCallback((newMessages: Message[]) => {
    const uniqueMessages = newMessages.filter((msg) => {
      if (messageIdsRef.current.has(msg.id)) {
        return false;
      }
      messageIdsRef.current.add(msg.id);
      return true;
    });

    if (uniqueMessages.length === 0) return;

    setMessages((prev) => {
      const merged = [...prev, ...uniqueMessages].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      // Cleanup if needed
      if (merged.length > CLEANUP_THRESHOLD) {
        const toRemove = merged.slice(0, merged.length - MAX_MESSAGES);
        toRemove.forEach((m) => messageIdsRef.current.delete(m.id));

        console.log(`🧹 Message Window: Cleaned up ${toRemove.length} old messages`);

        return merged.slice(-MAX_MESSAGES);
      }

      return merged;
    });
  }, []);

  /**
   * Update existing message
   */
  const updateMessage = useCallback((messageId: string, updates: Partial<Message>) => {
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, ...updates } : m)));
  }, []);

  /**
   * Clear all messages
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
    messageIdsRef.current.clear();
  }, []);

  /**
   * Get message by ID
   */
  const getMessage = useCallback(
    (messageId: string): Message | undefined => messages.find((m) => m.id === messageId),
    [messages]
  );

  /**
   * Check if message exists
   */
  const hasMessage = useCallback(
    (messageId: string): boolean => messageIdsRef.current.has(messageId),
    []
  );

  /**
   * Get current window stats
   */
  const getStats = useCallback(
    () => ({
      count: messages.length,
      maxSize: MAX_MESSAGES,
      threshold: CLEANUP_THRESHOLD,
      utilizationPercent: Math.round((messages.length / MAX_MESSAGES) * 100),
    }),
    [messages.length]
  );

  // Log stats when messages change (debug)
  useEffect(() => {
    if (messages.length > 0 && messages.length % 25 === 0) {
      const stats = getStats();
      console.log(`📊 Message Window Stats:`, stats);
    }
  }, [messages.length, getStats]);

  return {
    messages,
    addMessage,
    addMessages,
    updateMessage,
    clearMessages,
    getMessage,
    hasMessage,
    getStats,
    setMessages, // For compatibility with existing code
  };
};
