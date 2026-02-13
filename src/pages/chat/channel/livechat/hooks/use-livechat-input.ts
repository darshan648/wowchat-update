import type { RootState } from 'src/redux/store';
import type { OnChangeHandlerFunc } from 'react-mentions';

import { useRef, useState, useEffect, useCallback } from 'react';

import { useAppSelector } from 'src/hook/hooks';

import { useMentionInput } from 'src/components/mention-input';

// ----------------------------------------------------------------------

function isWithin24Hours(isoTime: string) {
  const inputTime = new Date(isoTime).getTime();
  const now = Date.now();
  const diff = now - inputTime;
  return diff <= 24 * 60 * 60 * 1000;
}

interface UseLiveChatInputParams {
  recipients: any;
  selectedConversationId: string | null;
  handleSendMessageVal: (conversationId: string, messageData: any) => void;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendMessageLoading: boolean;
  messages: any;
}

export function useLiveChatInput({
  recipients,
  selectedConversationId,
  handleSendMessageVal,
  updateConversationAssignee,
  isSendMessageLoading,
  messages,
}: UseLiveChatInputParams) {
  const MAX_MESSAGE_LENGTH = 160;

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);

  const [message, setMessage] = useState('');
  const [isEmojiPickerVisible, setEmojiPickerVisible] = useState(false);
  const [messageSendLoader, setMessageSendLoader] = useState(false);
  const [isTextSelected, setIsTextSelected] = useState(false);
  const [isRecentMessage, setIsRecentMessage] = useState(false);

  const {
    isPrivateNote,
    suggestions,
    mentionsByType,
    privateNoteToggler,
    mentionsHandler,
    // AI
    isFetchingAIReply,
    generatedText,
    aiResponseHandler,
    insertBtnHandler,
    clearGeneratedText,
    cancelAIRequest,
  } = useMentionInput({ setMessage, conversationHistory: messages });

  const clearInput = () => setMessage('');

  const formatSelectedText = (formatType: 'bold' | 'italic' | 'strikethrough') => {
    if (!inputRef.current) return;

    const input = inputRef.current;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;

    if (start === end) return;

    const selectedText = message.slice(start, end);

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

    setTimeout(() => {
      input.focus();
      input.setSelectionRange(start, start + formattedText.length);
    }, 0);
  };

  const scrollToBottom = () => {
    if (inputRef.current) {
      const inputElement = inputRef.current as HTMLTextAreaElement;
      setTimeout(() => {
        inputElement.scrollTop = inputElement.scrollHeight;
      }, 0);
    }
  };

  const handleChangeMessage: OnChangeHandlerFunc = (
    event,
    newValue,
    newPlainTextValue,
    mentions
  ) => {
    mentionsHandler(mentions);

    if (recipients?.channel?.channelType === 'SMS') {
      if (newValue.length <= MAX_MESSAGE_LENGTH) {
        setMessage(newValue);
      } else {
        setMessage(newValue.slice(0, MAX_MESSAGE_LENGTH));
      }
      return;
    }

    setMessage(newValue);
    scrollToBottom();
  };

  const handleMentionsBold = (text: string) => {
    const formatMentions = (txt: string) =>
      txt.replace(/@\[(.+?)\]\((.+?)\)/g, (_, display) => `*${display}*`);
    return formatMentions(text);
  };

  const handleSendMessage = useCallback(
    async (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const isEnter = event.key === 'Enter';
      const isCtrlEnter = event.ctrlKey && isEnter;
      const isPlainEnter = isEnter && !event.ctrlKey;

      const trimmedMessage = message.trimStart();
      const hasMessage = trimmedMessage.length > 0;

      if ((!isEnter && !isCtrlEnter) || event.shiftKey || (!hasMessage && !isPlainEnter)) return;

      event.preventDefault();

      const conversationAssignee = recipients?.conversationassign ?? [];

      if (selectedConversationId && hasMessage) {
        const hasMatchingAssignee = conversationAssignee?.some((assignee: any) => {
          if (assignee.assignedType === 'USER') return mentionsByType.user.includes(assignee.id);
          if (assignee.assignedType === 'TEAM') return mentionsByType.team.includes(assignee.id);
          return false;
        });

        if (!hasMatchingAssignee && isPrivateNote) {
          const oldDataArray =
            conversationAssignee?.map((a: any) => ({
              id: a.id,
              isUser: a.assignedType === 'USER',
            })) ?? [];

          const newDataArray = [
            ...(mentionsByType.user || []).map((id: string) => ({ id, isUser: true })),
            ...(mentionsByType.team || []).map((id: string) => ({ id, isUser: false })),
          ];

          await updateConversationAssignee(
            [...oldDataArray, ...newDataArray],
            selectedConversationId
          );
        }

        const messageData = {
          text: trimmedMessage,
          conversationId: selectedConversationId,
          messageType: 'OUTBOUND',
          senderId: loginApiData && 'id' in loginApiData ? loginApiData.id : '',
          userId: loginApiData && 'id' in loginApiData ? loginApiData.id : '',
          ...(isPrivateNote && {
            type: 'PRIVATE',
            isPrivate: true,
            text: handleMentionsBold(trimmedMessage),
            mentionedUserIds: mentionsByType.user,
            mentionedTeamIds: mentionsByType.team,
          }),
        };

        setEmojiPickerVisible(false);
        setMessage('');
        await handleSendMessageVal(selectedConversationId, messageData);
      }
    },
    [message, selectedConversationId, loginApiData, isPrivateNote]
  );

  const handleSent = async () => {
    if (!message) return;

    setMessageSendLoader(true);

    const conversationAssignee = recipients?.conversationassign ?? [];

    const hasMatchingAssignee = conversationAssignee?.some((assignee: any) => {
      if (assignee.assignedType === 'USER') return mentionsByType.user.includes(assignee.id);
      if (assignee.assignedType === 'TEAM') return mentionsByType.team.includes(assignee.id);
      return false;
    });

    if (!hasMatchingAssignee && isPrivateNote) {
      const oldDataArray =
        conversationAssignee?.map((a: any) => ({
          id: a.id,
          isUser: a.assignedType === 'USER',
        })) ?? [];

      const newDataArray = [
        ...(mentionsByType.user || []).map((id: string) => ({ id, isUser: true })),
        ...(mentionsByType.team || []).map((id: string) => ({ id, isUser: false })),
      ];

      await updateConversationAssignee(
        [...oldDataArray, ...newDataArray],
        selectedConversationId || ''
      );
    }

    const messageData = {
      text: message?.trim(),
      conversationId: selectedConversationId,
      messageType: 'OUTBOUND',
      senderId: loginApiData && 'id' in loginApiData ? loginApiData.id : '',
      userId: loginApiData && 'id' in loginApiData ? loginApiData.id : '',
      ...(isPrivateNote && {
        type: 'PRIVATE',
        isPrivate: true,
        text: handleMentionsBold(message?.trim()),
        mentionedUserIds: mentionsByType.user,
        mentionedTeamIds: mentionsByType.team,
      }),
    };

    if (selectedConversationId) {
      handleSendMessageVal(selectedConversationId ?? '', messageData);
      setMessage('');
      setMessageSendLoader(false);
    }
  };

  const handleEmojiSelect = (emoji: any) => {
    const emojiText = emoji.emoji;
    setMessage((prev) => prev + emojiText);
  };

  const handleSelectionChange = () => {
    if (inputRef.current) {
      const { selectionStart, selectionEnd } = inputRef.current;
      setIsTextSelected(selectionStart !== selectionEnd);
      setEmojiPickerVisible(false);
    }
  };

  const handleDisableInput = () =>
    message.length === 0 ||
    message?.trimStart().length === 0 ||
    messageSendLoader ||
    isSendMessageLoading;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setEmojiPickerVisible(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setEmojiPickerVisible(false);
  }, [selectedConversationId]);

  useEffect(() => {
    if (!isSendMessageLoading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSendMessageLoading]);

  useEffect(() => {
    if (recipients?.lastMessage) {
      const recent = isWithin24Hours(recipients?.lastMessage?.createdAt);
      setIsRecentMessage(recent);
    } else {
      setIsRecentMessage(false);
    }
  }, [recipients, recipients?.lastMessage?.createdAt]);

  return {
    // Refs
    inputRef,
    emojiPickerRef,
    // State
    message,
    isEmojiPickerVisible,
    setEmojiPickerVisible,
    isTextSelected,
    isRecentMessage,
    // Mention hook data
    isPrivateNote,
    suggestions,
    privateNoteToggler,
    isFetchingAIReply,
    generatedText,
    aiResponseHandler,
    insertBtnHandler,
    clearGeneratedText,
    cancelAIRequest,
    // Handlers
    formatSelectedText,
    handleChangeMessage,
    handleSendMessage,
    handleSent,
    handleEmojiSelect,
    handleSelectionChange,
    handleDisableInput,
    clearInput,
  };
}
