import type { Slide, SlideImage, SlideVideo } from 'yet-another-react-lightbox';

import { flushSync } from 'react-dom';
import { useState, useEffect, useCallback } from 'react';

import { useLightBox } from 'src/components/lightbox';

// ----------------------------------------------------------------------

interface UseMessengerListParams {
  messages: any[];
  loading: boolean;
  scrollContainerRef: any;
  isSendMessageLoading: boolean;
  showCheckBox: boolean;
  handleSelectedMessageTicket: (message: any) => void;
  handleResetMessageList: () => void;
}

export function useMessengerList({
  messages = [],
  loading,
  scrollContainerRef,
  isSendMessageLoading,
  showCheckBox,
  handleSelectedMessageTicket,
  handleResetMessageList,
}: UseMessengerListParams) {
  const [selectedMessage, setSelectedMessage] = useState<string[]>([]);

  // Initial scroll to bottom
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, []);

  // Prepare slides for lightbox
  const slides: Slide[] = Array.from(
    new Map<string, Slide>(
      messages
        ?.filter((message) => {
          // Keep only messages with attachments
          if (!message?.MessageAttachment?.length) return false;

          // Exclude LINE emojis (attachments like "emoji-xxxx.png")
          const attachment = message.MessageAttachment[0];
          return !attachment?.filename?.startsWith('emoji-');
        })
        ?.map((message) => {
          const attachment = message.MessageAttachment[0];
          const fileUrl = attachment?.fileUrl;

          // Handle LINE emoji files starting without full URLs
          const resolvedUrl = fileUrl?.startsWith('https') ? fileUrl : `/api/files/${fileUrl}`;

          // Determine if the file is video or image
          const isVideo =
            message.contentType?.startsWith('video') || attachment?.mimeType?.includes('video');

          const slide: Slide = isVideo
            ? ({
                type: 'video',
                sources: [{ src: resolvedUrl, type: 'video/mp4' }],
                autoPlay: true,
                controls: true,
                loop: true,
                muted: true,
              } as SlideVideo)
            : ({ src: resolvedUrl } as SlideImage);

          return [resolvedUrl, slide];
        }) ?? []
    ).values()
  );

  const lightbox = useLightBox(slides);

  const handleSelectedMessage = (message: any) => {
    // Batch state updates for better performance
    flushSync(() => {
      handleSelectedMessageTicket(message);
      setSelectedMessage((prev) =>
        prev.includes(message?.id)
          ? prev.filter((msgId) => msgId !== message?.id)
          : [...prev, message?.id]
      );
    });
  };

  const onOpenLightbox = useCallback(
    (value: string) => {
      lightbox.onOpen(value);
    },
    [lightbox]
  );

  // Preserve scroll position when loading more messages
  useEffect(() => {
    if (!loading && scrollContainerRef.current) {
      const previousScrollHeight = scrollContainerRef.current.scrollHeight;

      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          const newScrollHeight = scrollContainerRef.current.scrollHeight;
          scrollContainerRef.current.scrollTop += newScrollHeight - previousScrollHeight;
        }
      });
    }
  }, [messages, loading, scrollContainerRef]);

  // Auto-scroll when sending message
  useEffect(() => {
    if (isSendMessageLoading && scrollContainerRef.current) {
      const scrollContainer = scrollContainerRef.current;

      requestAnimationFrame(() => {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      });
    }
  }, [isSendMessageLoading, scrollContainerRef]);

  // Reset selection when checkbox is hidden
  useEffect(() => {
    if (!showCheckBox) {
      setSelectedMessage([]);
      handleSelectedMessageTicket(null);
      handleResetMessageList();
    }
  }, [showCheckBox]);

  return {
    selectedMessage,
    slides,
    lightbox,
    handleSelectedMessage,
    onOpenLightbox,
  };
}
