import type { RootState } from 'src/redux/store';
import type { IAddressItem } from 'src/types/common';
import type { OnChangeHandlerFunc } from 'react-mentions';

import { useRef, useState, useEffect, useCallback } from 'react';

import { useAppSelector } from 'src/hook/hooks';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { base64ToBlob, getBase64Info, uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';
import { useFilterTemplateMutation } from 'src/pages/setting/components/templates/slice/templateApi';

import { useMentionInput } from 'src/components/mention-input';

// ----------------------------------------------------------------------

function isWithin24Hours(isoTime: string) {
  const inputTime = new Date(isoTime).getTime();
  const now = Date.now();
  const diff = now - inputTime;
  return diff <= 24 * 60 * 60 * 1000; // 24 hours in ms
}

interface UseMessengerInputParams {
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
  sendDisable: boolean;
  selectedQuotedMessage: any;
  handleCancelQuotedMessage: () => void;
  channelType: string;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendMessageLoading?: boolean;
  messages: any;
  TamplateDiaLog: any;
}

export function useMessengerInput({
  recipients,
  selectedConversationId,
  handleSendMessageVal,
  handleChangeFile,
  fileData,
  handleCancelMedia,
  fileSelecetRef,
  selectedTemplate,
  sendDisable,
  selectedQuotedMessage,
  handleCancelQuotedMessage,
  channelType,
  updateConversationAssignee,
  isSendMessageLoading = false,
  messages,
  TamplateDiaLog,
}: UseMessengerInputParams) {
  const MAX_MESSAGE_LENGTH = 160;
  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();
  const [getTamplate, { isLoading: isTemplateLoading }] = useFilterTemplateMutation();

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);

  const [message, setMessage] = useState('');
  const [isEmojiPickerVisible, setEmojiPickerVisible] = useState(false);
  const [templates, setTemplates] = useState<IAddressItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [filterQuery, setFilterQuery] = useState('');
  const [messageSendLoader, setMessageSendLoader] = useState(false);
  const [isTextSelected, setIsTextSelected] = useState(false);
  const [isRecentMessage, setIsRecentMessage] = useState(false);
  const [anchorEl, setAnchorEl] = useState<boolean | null>(null);
  const open = Boolean(anchorEl);

  const {
    isPrivateNote,
    suggestions,
    mentionsByType,
    privateNoteToggler,
    mentionsHandler,
    handleMentionsBold,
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

    if (start === end) return; // No text selected

    const selectedText = message.slice(start, end);

    // Check if the selected text is already formatted with the same format type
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

  const scrollToBottom = () => {
    if (inputRef.current) {
      const inputElement = inputRef.current as HTMLTextAreaElement;
      setTimeout(() => {
        inputElement.scrollTop = inputElement.scrollHeight;
      }, 0);
    }
  };

  const fetchTemplate = async (pageNum: number, reset = false) => {
    if (loading) return;
    setLoading(true);

    try {
      const response = await getTamplate({
        filters: [
          {
            fieldname: 'status',
            search: recipients?.channel.channelType === 'LINE' ? 'ACTIVE' : 'APPROVED',
          },
          ...(recipients?.channel.channelType === 'WHATSAPP'
            ? [
                {
                  fieldname: 'channelId',
                  search: recipients?.channelId,
                },
              ]
            : []),
        ],
        ...(recipients?.channel.channelType === 'LINE' && {
          channelType: recipients?.channel.channelType,
        }),
        limit: 10,
        page: pageNum,
        globalSearch: filterQuery,
      }).unwrap();

      if (response?.list?.length) {
        const updatedField = response.list.map((template: any) => ({
          templateName: template?.components?.template?.title ?? template?.name,
          templateType: template?.components?.type ?? '',
          ...template,
        }));
        setTemplates((prev) => (reset ? updatedField : [...prev, ...updatedField]));
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMessageData = async () => {
    let messageData = {};

    const messengerSenderId = (() => {
      switch (channelType) {
        case 'SMS':
          return recipients?.channel?.id || '';

        case 'LINE':
          return recipients?.contact?.externalId?.replace(/^line-/, '') || '';

        case 'MESSENGER':
          return recipients?.channel?.MessengerConfig?.[0]?.pageId || '';

        case 'INSTAGRAM':
          return recipients?.lastInstagramMessage?.senderId || '';

        case 'MICROSOFTTEAMS':
          return recipients?.lastMicrosoftTeamsMessage?.extraData || '';

        default:
          return '';
      }
    })();

    if (fileData) {
      const { mimeType } = getBase64Info(fileData?.fileContent);
      const blob = base64ToBlob(fileData?.fileContent);
      if (!blob) throw new Error('Failed to convert base64 to Blob');

      const file = new File([blob], fileData?.fileName, { type: mimeType });

      const data = await putPresignedMediaUrl({ fileName: fileData?.fileName });

      await uploadFileToGCS(file, data?.data?.url, data?.data?.mimeType);

      const mediaType = mimeType.split('/')[0] || 'document';
      const mediaTypes = [
        { type: 'image', extensions: ['png', 'jpg', 'jpeg', 'gif', 'bmp'] },
        { type: 'audio', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac'] },
        { type: 'video', extensions: ['mp4', 'webm', 'ogg'] },
        {
          type: 'file',
          extensions: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'],
        },
      ];
      const updatedMediaType = mediaTypes.find(({ type }) => type === mediaType)?.type || 'file';

      messageData = {
        caption: message,
        conversationId: recipients.id,
        senderId: messengerSenderId,
        userId: (loginApiData && 'id' in loginApiData && loginApiData?.id) || '',
        messageType: 'OUTBOUND',
        type:
          channelType === 'MICROSOFTTEAMS'
            ? updatedMediaType === 'file'
              ? 'document'
              : updatedMediaType
            : updatedMediaType,
        link: data?.data?.filePath,
        filename: fileData?.fileName,
        ...(isPrivateNote && {
          type: 'PRIVATE',
          isPrivate: true,
          caption: handleMentionsBold(message),
          mentionedUserIds: mentionsByType.user,
          mentionedTeamIds: mentionsByType.team,
        }),
        ...(selectedQuotedMessage && { quotedId: selectedQuotedMessage.id }),
      };
    } else if (selectedTemplate) {
      messageData = {
        conversationId: recipients.id,
        senderId: messengerSenderId,
        userId: (loginApiData && 'id' in loginApiData && loginApiData?.id) || '',
        messageType: 'OUTBOUND',
        type: 'template',
        templateName: selectedTemplate?.id,
      };
    } else {
      messageData = {
        text: message,
        conversationId: recipients.id,
        senderId: messengerSenderId,
        userId: (loginApiData && 'id' in loginApiData && loginApiData?.id) || '',
        messageType: 'OUTBOUND',
        filename: '',
        type: 'text',
        ...(selectedQuotedMessage && { quotedId: selectedQuotedMessage.id }),
        ...(isPrivateNote && {
          type: 'PRIVATE',
          isPrivate: true,
          text: handleMentionsBold(message),
          mentionedUserIds: mentionsByType.user,
          mentionedTeamIds: mentionsByType.team,
        }),
      };
    }

    return messageData;
  };

  const handleSent = async () => {
    if (!message && !fileData && !selectedTemplate) return;
    setMessageSendLoader(true);
    const messageData = await getMessageData();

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

    if (selectedConversationId) {
      handleSendMessageVal(selectedConversationId ?? '', messageData);
      setMessage('');
      handleCancelQuotedMessage();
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
    scrollToBottom();
  };

  const handleClickTemplate = async (event: React.MouseEvent<HTMLButtonElement>) => {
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

  const getFilteredTamplates = useCallback(
    (query: string) => {
      if (!open) return;
      setFilterQuery(query);
      setPage(1);
      getTamplate({
        filters: [
          {
            fieldname: 'status',
            search: recipients?.channel.channelType === 'LINE' ? 'ACTIVE' : 'APPROVED',
          },
          ...(recipients?.channel.channelType === 'WHATSAPP'
            ? [
                {
                  fieldname: 'channelId',
                  search: recipients?.channelId,
                },
              ]
            : []),
        ],
        ...(recipients?.channel.channelType === 'LINE' && {
          channelType: recipients?.channel.channelType,
        }),
        limit: 10,
        page: 1,
        globalSearch: query,
      })
        .unwrap()
        .then((res: any) => {
          const updatedField = res.list.map((template: any) => ({
            templateName: template?.components?.template?.title ?? template?.name,
            templateType: template?.components?.type ?? '',
            ...template,
          }));
          setTemplates(updatedField);
          setTotalPages(res.totalPages);
        });
    },
    [open]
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

  const handleAttach = useCallback(() => {
    if (fileSelecetRef.current) {
      fileSelecetRef.current.click();
      handleCancelMedia();
    }
  }, []);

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

      const conversationAssignee = recipients?.conversationassign ?? [];

      const hasMatchingAssignee = conversationAssignee?.some((assignee: any) => {
        if (assignee.assignedType === 'USER') return mentionsByType.user.includes(assignee.id);
        if (assignee.assignedType === 'TEAM') return mentionsByType.team.includes(assignee.id);
        return false;
      });

      if (!hasMatchingAssignee && isPrivateNote && selectedConversationId) {
        const oldDataArray = conversationAssignee?.map((a: any) => ({
          id: a.id,
          isUser: a.assignedType === 'USER',
        }));

        const newDataArray = [
          ...(mentionsByType.user || []).map((id: string) => ({ id, isUser: true })),
          ...(mentionsByType.team || []).map((id: string) => ({ id, isUser: false })),
        ];

        await updateConversationAssignee(
          [...oldDataArray, ...newDataArray],
          selectedConversationId
        );
      }

      if (selectedConversationId) {
        const messageData = await getMessageData();
        setEmojiPickerVisible(false);
        handleSendMessageVal(selectedConversationId, messageData);
        setMessage('');
        handleCancelQuotedMessage();
      }
    },
    [
      message,
      selectedConversationId,
      recipients,
      loginApiData,
      fileData,
      handleSendMessageVal,
      setMessage,
    ]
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

  return {
    // Refs
    inputRef,
    emojiPickerRef,
    // State
    message,
    isEmojiPickerVisible,
    setEmojiPickerVisible,
    templates,
    page,
    loading,
    totalPages,
    filterQuery,
    messageSendLoader,
    isTextSelected,
    isRecentMessage,
    anchorEl,
    open,
    // Mention input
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
    // Handlers
    clearInput,
    formatSelectedText,
    handleChangeMessage,
    scrollToBottom,
    fetchTemplate,
    getMessageData,
    handleSent,
    handleEmojiSelect,
    handleSelectionChange,
    handleDisableInput,
    handlePaste,
    handleClickTemplate,
    handleCloseTamplate,
    getFilteredTamplates,
    handleScroll,
    handleAttach,
    handleSendMessage,
    // Template loading
    isTemplateLoading,
  };
}
