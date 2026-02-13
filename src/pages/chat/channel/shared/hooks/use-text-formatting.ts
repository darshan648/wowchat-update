import { useRef } from 'react';

// ----------------------------------------------------------------------

interface UseTextFormattingParams {
  message: string;
  setMessage: (message: string) => void;
  inputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement>;
}

export function useTextFormatting({ message, setMessage, inputRef }: UseTextFormattingParams) {
  const formatSelectedText = (formatType: 'bold' | 'italic' | 'strikethrough') => {
    if (!inputRef.current) return;

    const input = inputRef.current;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;

    if (start === end) return; // No text selected

    const selectedText = message.slice(start, end);

    // Check if already formatted
    const formatSymbols = {
      bold: '*',
      italic: '_',
      strikethrough: '~',
    };
    const symbol = formatSymbols[formatType];
    if (selectedText.startsWith(symbol) && selectedText.endsWith(symbol)) {
      return;
    }

    let formattedText = selectedText;

    switch (formatType) {
      case 'bold':
        formattedText = `*${selectedText}*`;
        break;
      case 'italic':
        formattedText = `_${selectedText}_`;
        break;
      case 'strikethrough':
        formattedText = `~${selectedText}~`;
        break;
      default:
        formattedText = selectedText;
    }

    const updatedMessage = message.slice(0, start) + formattedText + message.slice(end);
    setMessage(updatedMessage);

    // Restore cursor position
    setTimeout(() => {
      input.focus();
      input.setSelectionRange(start, start + formattedText.length);
    }, 0);
  };

  return {
    formatSelectedText,
  };
}
