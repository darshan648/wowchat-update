import type { RootState } from 'src/redux/store';
import type { MentionItem } from 'react-mentions';
import type { IAddressItem } from 'src/types/common';

import { useRef, useState, useEffect, useCallback } from 'react';

import { useAppSelector } from 'src/hook/hooks';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { initialConversation } from 'src/pages/chat/utils/initial-conversation';
import { useFilterTemplateMutation } from 'src/pages/setting/components/templates/slice/templateApi';

import { useMentionInput } from 'src/components/mention-input';

// ----------------------------------------------------------------------

function isWithin24Hours(isoTime: string) {
  const inputTime = new Date(isoTime).getTime();
  const now = Date.now();
  const diff = now - inputTime;
  return diff <= 24 * 60 * 60 * 1000;
}

interface UseWhatsAppMessageInputParams {
  recipients: any;
  selectedConversationId: string | null;
  handleSendMessageVal: (conversationId: string, messageData: any) => void;
  handleChangeFile: (fileData: {
    fileContent: string;
    fileName: string;
    isCustom: boolean;
  }) => void;
  fileData: any;
  handleCancelMedia: () => void;
  fileSelecetRef: any;
  selectedTemplate: any;
  selectedVariable: any;
  getMediaUrl: any;
  sendDisable: boolean;
  selectedQuotedMessage: any;
  handleCancelQuotedMessage: () => void;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void | Promise<any>;
  isSendMessageLoading: boolean;
  messages: any;
  TamplateDiaLog: any;
  handleSelectTemplate: (value: any) => void;
}

export function useWhatsAppMessageInput({
  recipients,
  selectedConversationId,
  handleSendMessageVal,
  handleChangeFile,
  fileData,
  handleCancelMedia,
  fileSelecetRef,
  selectedTemplate,
  selectedVariable,
  getMediaUrl,
  sendDisable,
  selectedQuotedMessage,
  handleCancelQuotedMessage,
  updateConversationAssignee,
  isSendMessageLoading,
  messages,
  TamplateDiaLog,
  handleSelectTemplate,
}: UseWhatsAppMessageInputParams) {
  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();
  const [getTamplate, { isLoading: isTemplateLoading }] = useFilterTemplateMutation();

  const { loginApiData } = useAppSelector((state: RootState) => state.auth);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);

  const [message, setMessage] = useState('');
  const [isEmojiPickerVisible, setEmojiPickerVisible] = useState(false);
  const [templates, setTemplates] = useState<IAddressItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [messageSendLoader, setMessageSendLoader] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [filterQuery, setFilterQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState<boolean | null>(null);
  const [isRecentMessage, setIsRecentMessage] = useState(false);
  const [isTextSelected, setIsTextSelected] = useState(false);

  const {
    isPrivateNote,
    suggestions,
    mentionsByType,
    privateNoteToggler,
    mentionsHandler,
    handleMentionsBold,
    isFetchingAIReply,
    generatedText,
    aiResponseHandler,
    insertBtnHandler,
    clearGeneratedText,
    cancelAIRequest,
  } = useMentionInput({ setMessage, conversationHistory: messages });

  const open = Boolean(anchorEl);

  const clearInput = () => setMessage('');

  const handleSelectionChange = () => {
    if (inputRef.current) {
      const { selectionStart, selectionEnd } = inputRef.current;
      setIsTextSelected(selectionStart !== selectionEnd);
      setEmojiPickerVisible(false);
    }
  };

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

  const fetchTemplate = async (pageNum: number, reset = false) => {
    if (loading) return;
    setLoading(true);

    try {
      const response = await getTamplate({
        filters: [
          {
            fieldname: 'status',
            search: 'APPROVED',
          },
          {
            fieldname: 'channelId',
            search: recipients?.channelId,
          },
        ],
        channleType: 'WHATSAPP',
        limit: 10,
        page: pageNum,
        globalSearch: filterQuery,
        channelType: recipients?.channel?.channelType,
      }).unwrap();

      if (response?.list?.length) {
        setTemplates((prev) => (reset ? response?.list : [...prev, ...response.list]));
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDisableInput = () =>
    ((message.length === 0 || message?.trimStart().length === 0) &&
      !selectedTemplate &&
      !fileData) ||
    (selectedTemplate && sendDisable) ||
    isSendMessageLoading ||
    messageSendLoader;

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            handleChangeFile({
              fileContent: reader.result as string,
              fileName: file.name,
              isCustom: false,
            });
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  const handleSent = async () => {
    if (!message && !fileData && !selectedTemplate) return;
    setMessageSendLoader(true);

    const conversationAssignee = recipients?.conversationassign ?? [];

    const hasMatchingAssignee = conversationAssignee?.some((assignee: any) => {
      if (assignee.assignedType === 'USER') return mentionsByType.user.includes(assignee.id);
      if (assignee.assignedType === 'TEAM') return mentionsByType.team.includes(assignee.id);
      return false;
    });

    if (!hasMatchingAssignee && isPrivateNote && selectedConversationId) {
      const oldDataArray =
        conversationAssignee?.map((a: any) => ({
          id: a.id,
          isUser: a.assignedType === 'USER',
        })) ?? [];

      const newDataArray = [
        ...(mentionsByType.user || []).map((id: string) => ({ id, isUser: true })),
        ...(mentionsByType.team || []).map((id: string) => ({ id, isUser: false })),
      ];

      await updateConversationAssignee([...oldDataArray, ...newDataArray], selectedConversationId);
    }

    const result = await initialConversation({
      message: message?.trim(),
      recipients,
      me: loginApiData,
      fileData: fileData?.fileContent,
      fileName: fileData?.fileName,
      getSignedUrl: putPresignedMediaUrl,
      selectedTemplate,
      selectedVariable,
      getMediaUrl,
      selectedQuotedMessage,
      ...(isPrivateNote && {
        isPrivate: true,
        message: handleMentionsBold(message?.trim()),
        mentionedUserIds: mentionsByType.user,
        mentionedTeamIds: mentionsByType.team,
      }),
    });

    const { messageData } = result;

    if (selectedConversationId) {
      handleSendMessageVal(selectedConversationId ?? '', messageData);
      setMessage('');
      handleCancelQuotedMessage();
      setMessageSendLoader(false);
    }
  };

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    TamplateDiaLog.onTrue();
    setAnchorEl(true);
    handleCancelMedia();
  };

  const handleCloseTamplate = () => {
    setTemplates([]);
    setPage(1);
    setTotalPages(0);
    setFilterQuery('');
    TamplateDiaLog.onFalse();
    setAnchorEl(false);
  };

  const handleEmojiSelect = (emoji: any) => {
    const emojiText = emoji.emoji;
    setMessage((prev) => prev + emojiText);
  };

  const handleAttach = useCallback(() => {
    if (fileSelecetRef.current) {
      fileSelecetRef.current.click();
      handleCancelMedia();
    }
  }, []);

  const handleChangeMessage = useCallback(
    (
      event: { target: { value: string } },
      newValue: string,
      newPlainTextValue: string,
      mentions: MentionItem[]
    ) => {
      mentionsHandler(mentions);
      setMessage(newValue);
      scrollToBottom();
    },
    []
  );

  const scrollToBottom = () => {
    if (inputRef.current) {
      const inputElement = inputRef.current as HTMLTextAreaElement;
      setTimeout(() => {
        inputElement.scrollTop = inputElement.scrollHeight;
      }, 0);
    }
  };

  const handleSendMessage = useCallback(
    async (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const isEnter = event.key === 'Enter';
      const isCtrlEnter = event.ctrlKey && isEnter;
      const isPlainEnter = isEnter && !event.ctrlKey;

      const trimmedMessage = message.trimStart();
      const hasMessage = trimmedMessage.length > 0;
      const hasFile = !!fileData;

      if (
        (!isEnter && !isCtrlEnter) ||
        event.shiftKey ||
        (!hasMessage && !(isPlainEnter && hasFile))
      ) {
        return;
      }

      event.preventDefault();

      if (selectedConversationId) {
        const conversationAssignee = recipients?.conversationassign ?? [];

        const hasMatchingAssignee = conversationAssignee?.some((assignee: any) => {
          if (assignee.assignedType === 'USER') return mentionsByType.user.includes(assignee.id);
          if (assignee.assignedType === 'TEAM') return mentionsByType.team.includes(assignee.id);
          return false;
        });

        if (!hasMatchingAssignee && isPrivateNote && selectedConversationId) {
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

        const { messageData } = await initialConversation({
          message: message?.trim(),
          recipients,
          me: loginApiData,
          fileData: fileData?.fileContent,
          fileName: fileData?.fileName,
          getSignedUrl: putPresignedMediaUrl,
          selectedTemplate,
          selectedVariable,
          getMediaUrl,
          selectedQuotedMessage,
          ...(isPrivateNote && {
            isPrivate: true,
            message: handleMentionsBold(message?.trim()),
            mentionedUserIds: mentionsByType.user,
            mentionedTeamIds: mentionsByType.team,
          }),
        });

        setEmojiPickerVisible(false);
        handleSendMessageVal(selectedConversationId, messageData);
        setMessage('');
        handleCancelQuotedMessage();
      }
    },
    [message, selectedConversationId, recipients, loginApiData, fileData, handleSendMessageVal]
  );

  const handleScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
      setTotalPages((prev) => prev);
      if (loading || page >= totalPages) return;

      if (scrollTop + clientHeight >= scrollHeight - 1) {
        setLoading(true);
        fetchTemplate(page + 1);
      }
    },
    [loading, page, totalPages]
  );

  const getFilteredTamplates = useCallback(
    (query: string) => {
      if (!open) return;
      setFilterQuery(query);
      setPage(1);
      getTamplate({
        filters: [
          {
            fieldname: 'status',
            search: 'APPROVED',
          },
          {
            fieldname: 'channelId',
            search: recipients?.channelId,
          },
        ],
        limit: 10,
        page: 1,
        globalSearch: query,
        channelType: recipients?.channel?.channelType,
      })
        .unwrap()
        .then((res: any) => {
          setTemplates(res.list);
          setTotalPages(res.totalPages);
        });
    },
    [open]
  );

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
    setTemplates([]);
    setMessage('');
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

  useEffect(() => {
    if (isPrivateNote) {
      handleCancelMedia();
      handleSelectTemplate(null);
      handleCancelQuotedMessage();
    }
  }, [isPrivateNote]);

  return {
    // Refs
    inputRef,
    emojiPickerRef,
    // State
    message,
    isEmojiPickerVisible,
    setEmojiPickerVisible,
    templates,
    messageSendLoader,
    isTextSelected,
    isRecentMessage,
    open,
    // Mention input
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
    clearInput,
    handleSelectionChange,
    formatSelectedText,
    handleDisableInput,
    handlePaste,
    handleSent,
    handleClick,
    handleCloseTamplate,
    handleEmojiSelect,
    handleAttach,
    handleChangeMessage,
    handleSendMessage,
    handleScroll,
    getFilteredTamplates,
    // Loading
    isTemplateLoading,
  };
}
