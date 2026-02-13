import type { Slide, SlideImage, SlideVideo } from 'yet-another-react-lightbox';

import { flushSync } from 'react-dom';
import { useState, useEffect, useCallback } from 'react';

import { useAppSelector } from 'src/hook/hooks';

import { useLightBox } from 'src/components/lightbox';

// ----------------------------------------------------------------------

interface UseWhatsAppMessageListParams {
  messages: any[];
  loading: boolean;
  scrollContainerRef: any;
  isSendMessageLoading: boolean;
  showCheckBox: boolean;
  handleSelectedMessageTicket: (message: any) => void;
  handleResetMessageList: () => void;
}

export function useWhatsAppMessageList({
  messages = [],
  loading,
  scrollContainerRef,
  isSendMessageLoading,
  showCheckBox,
  handleSelectedMessageTicket,
  handleResetMessageList,
}: UseWhatsAppMessageListParams) {
  const [selectedMessage, setSelectedMessage] = useState<string[]>([]);
  const isPrivateNoteR = useAppSelector(({ chat }) => chat.isPrivateNoteR);

  // Initial scroll to bottom
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, []);

  // Prepare slides for lightbox
  const slides: Slide[] = messages
    ?.filter((message) => message?.MessageAttachment?.length > 0)
    ?.map((message) => {
      const attachment = message?.MessageAttachment[0];

      if (message.contentType.startsWith('video')) {
        return {
          type: 'video',
          sources: [{ src: attachment?.fileUrl, type: 'video/mp4' }],
          autoPlay: true,
          controls: true,
          loop: true,
          muted: true,
        } as SlideVideo;
      }

      return { src: attachment?.fileUrl } as SlideImage;
    });

  const lightbox = useLightBox(slides);

  const handleSelectedMessage = useCallback(
    (message: any) => {
      // Batch state updates for better performance
      flushSync(() => {
        handleSelectedMessageTicket(message);
        setSelectedMessage((prev) =>
          prev.includes(message?.id)
            ? prev.filter((msgId) => msgId !== message?.id)
            : [...prev, message?.id]
        );
      });
    },
    [handleSelectedMessageTicket]
  );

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
    isPrivateNoteR,
    handleSelectedMessage,
    onOpenLightbox,
  };
}
