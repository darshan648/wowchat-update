import { useState } from 'react';

// ----------------------------------------------------------------------

interface UseMessageScrollParams {
  scrollContainerRef: React.RefObject<HTMLDivElement>;
}

export function useMessageScroll({ scrollContainerRef }: UseMessageScrollParams) {
  const scrollToBottom = () => {
    if (scrollContainerRef.current) {
      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
      });
    }
  };

  const preserveScrollPosition = (callback: () => void) => {
    if (!scrollContainerRef.current) return;

    const previousScrollHeight = scrollContainerRef.current.scrollHeight;

    callback();

    requestAnimationFrame(() => {
      if (scrollContainerRef.current) {
        const newScrollHeight = scrollContainerRef.current.scrollHeight;
        scrollContainerRef.current.scrollTop += newScrollHeight - previousScrollHeight;
      }
    });
  };

  return {
    scrollToBottom,
    preserveScrollPosition,
  };
}
