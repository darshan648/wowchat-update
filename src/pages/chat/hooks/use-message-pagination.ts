import { useMemo, useState, useCallback } from 'react';

interface UsePaginationOptions {
  messages: any[];
  pageSize?: number;
  initialPage?: number;
}

interface UsePaginationReturn {
  visibleMessages: any[];
  loadMore: () => void;
  hasMore: boolean;
  currentPage: number;
  totalPages: number;
  reset: () => void;
  isLoading: boolean;
  handleScroll: (event: React.UIEvent<HTMLDivElement>) => void;
}

/**
 * useMessagePagination Hook
 *
 * Handles message pagination for large message lists.
 * Loads messages in chunks to improve performance.
 * Supports auto-load when scrolling to top.
 *
 * @param messages - All messages
 * @param pageSize - Number of messages per page (default: 50)
 * @param initialPage - Starting page (default: 1)
 * @param autoLoad - Auto-load on scroll to top (default: false)
 *
 * @example
 * ```tsx
 * const { visibleMessages, loadMore, hasMore, handleScroll } = useMessagePagination({
 *   messages: allMessages,
 *   pageSize: 50,
 *   autoLoad: true,
 * });
 * ```
 */
export const useMessagePagination = ({
  messages,
  pageSize = 50,
  initialPage = 1,
}: UsePaginationOptions): UsePaginationReturn => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(false);

  // Calculate total pages
  const totalPages = Math.ceil(messages.length / pageSize);

  // Get visible messages (from start to current page)
  const visibleMessages = useMemo(() => {
    const endIndex = currentPage * pageSize;
    return messages.slice(0, endIndex);
  }, [messages, currentPage, pageSize]);

  // Load more messages
  const loadMore = useCallback(() => {
    if (currentPage < totalPages && !isLoading) {
      setIsLoading(true);
      // Simulate async loading
      setTimeout(() => {
        setCurrentPage((prev) => prev + 1);
        setIsLoading(false);
      }, 100);
    }
  }, [currentPage, totalPages, isLoading]);

  // Check if more messages available
  const hasMore = currentPage < totalPages;

  // Reset pagination when messages change significantly
  const reset = useCallback(() => {
    setCurrentPage(initialPage);
  }, [initialPage]);

  // Handle scroll event for auto-load
  const handleScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop } = event.currentTarget;

      // Load more when scrolled near top (within 100px)
      if (scrollTop < 100 && hasMore && !isLoading) {
        loadMore();
      }
    },
    [hasMore, isLoading, loadMore]
  );

  return {
    visibleMessages,
    loadMore,
    hasMore,
    currentPage,
    totalPages,
    reset,
    isLoading,
    handleScroll,
  };
};
