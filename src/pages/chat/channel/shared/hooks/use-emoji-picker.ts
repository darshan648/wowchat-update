import { useRef, useState, useEffect } from 'react';

// ----------------------------------------------------------------------

interface UseEmojiPickerParams {
  onEmojiSelect?: (emoji: string) => void;
}

export function useEmojiPicker({ onEmojiSelect }: UseEmojiPickerParams = {}) {
  const [isEmojiPickerVisible, setEmojiPickerVisible] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);

  const handleEmojiSelect = (emoji: any) => {
    const emojiText = emoji.emoji || emoji;
    if (onEmojiSelect) {
      onEmojiSelect(emojiText);
    }
    return emojiText;
  };

  const toggleEmojiPicker = () => {
    setEmojiPickerVisible((prev) => !prev);
  };

  const closeEmojiPicker = () => {
    setEmojiPickerVisible(false);
  };

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setEmojiPickerVisible(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return {
    isEmojiPickerVisible,
    setEmojiPickerVisible,
    emojiPickerRef,
    handleEmojiSelect,
    toggleEmojiPicker,
    closeEmojiPicker,
  };
}
