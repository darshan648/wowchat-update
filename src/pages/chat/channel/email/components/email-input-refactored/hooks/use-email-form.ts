import type { actionName } from 'src/components/mention-input/types';
import type { MentionInputHandle } from 'src/components/mention-input';

import { useForm } from 'react-hook-form';
import { useRef, useState, useEffect } from 'react';

import { cleanHtml, markdownToHtml } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';

import { useSettingsContext } from 'src/components/settings';
import { useMentionInput } from 'src/components/mention-input';

import { useEmailSignature } from './use-email-signature';
import { useEmailAttachments } from './use-email-attachments';

import type { EmailFormValues } from '../types';

type UseEmailFormProps = {
  recipients: any;
  loginApiData: any;
  emailListData: any;
  selectedConversationId: string | null;
  handleSendEmail: (id: string, data: any) => void;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendEmailLoading: boolean;
  messages: any;
};

type PanelMode = 'none' | 'email' | 'note';

export function useEmailForm({
  recipients,
  loginApiData,
  emailListData,
  selectedConversationId,
  handleSendEmail,
  updateConversationAssignee,
  isSendEmailLoading,
  messages,
}: UseEmailFormProps) {
  const { t } = useTranslate('translation');
  const settings = useSettingsContext();

  // Panel State
  const [panel, setPanel] = useState<PanelMode>('none');

  // Editor State
  const [editorVisible, setEditorVisible] = useState(false);
  const [editorContent, setEditorContent] = useState('');
  const [resetEditor, setResetEditor] = useState(false);
  const [editorError, setEditorError] = useState(false);

  // Refs
  const fileSelectRef = useRef<HTMLInputElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);
  const noteWrapRef = useRef<HTMLDivElement | null>(null);
  const mentionInputRef = useRef<MentionInputHandle | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const editorRef = useRef<any>(null);

  // Sub-hooks
  const attachmentState = useEmailAttachments();
  const { attachmentsGCSPath, clearAttachments } = attachmentState;

  const methods = useForm<EmailFormValues>({
    defaultValues: {
      to: '',
      cc: '',
      subject: '',
      message: '',
      privateNote: '',
    },
  });

  const {
    watch,
    setError,
    clearErrors,
    reset,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = methods;

  // Validation
  const validateEmailBody = (body: string) => {
    const length = new TextEncoder().encode(body).length;
    if (length > 2 * 1024 * 1024) {
      setError('message', {
        type: 'manual',
        message: t('EMAIL_BODY_EXCEEDS_LIMIT'),
      });
      setEditorError(true);
      return false;
    }
    clearErrors('message');
    setEditorError(false);
    return true;
  };

  const signatureState = useEmailSignature(
    loginApiData,
    editorContent,
    setEditorContent,
    setValue as (field: string, value: any) => void,
    validateEmailBody,
    editorRef
  );

  // Mention / AI Input State
  const [message, setMessage] = useState('');
  const [isEmojiPickerVisible, setEmojiPickerVisible] = useState(false);
  const [emojiAnchorEl, setEmojiAnchorEl] = useState<HTMLElement | null>(null);

  const mentionState = useMentionInput({
    setMessage,
    conversationHistory: messages,
    isEmailChannel: true,
  });

  const { isPrivateNote, privateNoteToggler, mentionsByType, handleMentionsBold } = mentionState;

  // AI Modal State
  const [isGenerateTxtModalOpen, setIsGenerateTxtModalOpen] = useState(false);
  const [messageBeforeTransform, setMessageBeforeTransform] = useState<string | null>(null);
  const [tranformType, setTranformType] = useState<actionName>(null);

  // Derived Values
  const [showCc, setShowCc] = useState(false);
  const watchPrivateNote = watch('privateNote') ?? '';
  const watchMessage = watch('message') ?? '';
  const isMessageEmpty = cleanHtml(watchMessage) === '';
  const isReply = emailListData?.length > 0;
  const fixedText = recipients?.contact?.email || '';

  // --- Effects ---

  // Reset on conversation change
  useEffect(() => {
    reset({ to: '', subject: '', message: '', cc: '' });
    setEditorContent('');
    clearAttachments();
    setResetEditor(true);
    setEditorVisible(false);
    signatureState.setSignatureAdded(localStorage.getItem('email_signature_enabled') === 'true');
    setShowCc(false);
    setPanel('none');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedConversationId]);

  // Set subject on reply
  useEffect(() => {
    if (isReply && emailListData?.length > 0) {
      const lastEmail = emailListData[emailListData.length - 1];
      const subject = lastEmail?.metadata?.subject || lastEmail?.subject || '';
      const prefixedSubject =
        subject && !subject.toLowerCase().startsWith('re:') ? `Re: ${subject}` : subject;
      setValue('subject', prefixedSubject);
    }
  }, [emailListData, setValue, isReply]);

  // Sync panel with editor visibility & private note mode
  useEffect(() => {
    setEditorVisible(panel === 'email');
    if (panel === 'note' && !isPrivateNote) privateNoteToggler();
    else if (panel !== 'note' && isPrivateNote) privateNoteToggler();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel]);

  // Sync mention input message with form
  useEffect(() => {
    if (message) {
      const setVal = isPrivateNote ? 'privateNote' : 'message';
      const updatedMsg = isPrivateNote ? message : markdownToHtml(message);

      setValue(setVal, updatedMsg);
      if (!isPrivateNote) setEditorContent(updatedMsg);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message, isPrivateNote]);

  // --- Handlers ---

  const clearValues = () => {
    setValue('message', '');
    setValue('privateNote', '');
    setEditorContent('');
    setMessage('');
    setMessageBeforeTransform(null);
    setTranformType(null);
  };

  const handleSendMessage = async (
    event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const isEnter = event.key === 'Enter';
    const isPlainEnter = isEnter && !event.ctrlKey;

    if (isSendEmailLoading) return;

    const trimmedMessage = (watchPrivateNote ?? '').trim();
    if (!trimmedMessage && isPlainEnter) return;

    if (!selectedConversationId) return;

    const conversationAssignee = recipients?.conversationassign;

    const hasMatchingAssignee = conversationAssignee?.some((assignee: any) => {
      if (assignee.assignedType === 'USER') {
        return mentionsByType.user.includes(assignee.id);
      }
      if (assignee.assignedType === 'TEAM') {
        return mentionsByType.team.includes(assignee.id);
      }
      return false;
    });

    if (!hasMatchingAssignee && isPrivateNote) {
      const oldDataArray = conversationAssignee.map((a: any) => ({
        id: a.id,
        isUser: a.assignedType === 'USER',
      }));

      const newDataArray = [
        ...(mentionsByType.user || []).map((id: string) => ({ id, isUser: true })),
        ...(mentionsByType.team || []).map((id: string) => ({ id, isUser: false })),
      ];

      await updateConversationAssignee([...oldDataArray, ...newDataArray], selectedConversationId);
    }

    handleSendEmail(selectedConversationId, {
      conversationId: recipients.id,
      senderId: loginApiData.id,
      userId: loginApiData.id,
      assignedType: 'USER',
      ...(isPrivateNote && {
        type: 'PRIVATE',
        isPrivate: true,
        text: handleMentionsBold(trimmedMessage),
        mentionedUserIds: mentionsByType.user,
        mentionedTeamIds: mentionsByType.team,
      }),
    });

    reset({ to: '', subject: '', message: '', cc: '', privateNote: '' });
    setPanel('none');
    clearValues();
  };

  const onSubmit = async (data: EmailFormValues) => {
    if (isSendEmailLoading) return;
    if (selectedConversationId) {
      const channelDetails = recipients.channel?.config?.settings?.provider;
      const lastEmail =
        channelDetails === 'google'
          ? emailListData[emailListData.length - 1]
          : emailListData.find((email: any) => email.emailType === 'INBOUND') || '';

      const payload: any = {
        conversationId: recipients.id,
        senderId: loginApiData.id,
        userId: loginApiData.id,
        assignedType: 'USER',
      };

      if (isPrivateNote) {
        payload.type = 'PRIVATE';
        payload.isPrivate = true;
        payload.text = handleMentionsBold(data.privateNote ?? '');
        payload.mentionedUserIds = mentionsByType.user;
        payload.mentionedTeamIds = mentionsByType.team;
      } else {
        payload.to = fixedText;
        payload.subject = data.subject;
        payload.cc = data?.cc || '';
        payload.text = '';
        payload.html = editorContent;
        // Use the GCS paths from the hook state
        payload.links = attachmentsGCSPath;

        payload.inReplyTo =
          channelDetails === 'google' ? lastEmail?.externalId || '' : lastEmail?.id || '';

        if (isReply) {
          payload.threadId = lastEmail?.metadata?.threadId || lastEmail?.threadId || '';
        }

        payload.references =
          channelDetails === 'google' ? lastEmail?.externalId || '' : lastEmail?.id || '';
      }

      handleSendEmail(selectedConversationId, payload);

      reset({ to: '', subject: '', message: '', cc: '', privateNote: '' });
      setEditorContent('');
      clearAttachments();
      setResetEditor(true);
      signatureState.setSignatureAdded(false);
      setEditorVisible(false);
      setPanel('none');
      clearValues();
      setTimeout(() => setResetEditor(false), 100);
    }
  };

  const menuClickHandler = (menu: actionName) => {
    if (menu === 'helpMeWrite') {
      setIsGenerateTxtModalOpen(true);
    } else {
      setMessageBeforeTransform(message);
      setTranformType(menu);
      setIsGenerateTxtModalOpen(true);
    }
  };

  return {
    methods,
    control,
    handleSubmit,
    errors,
    onSubmit,
    // State
    panel,
    setPanel,
    editorVisible,
    editorContent,
    setEditorContent,
    resetEditor,
    editorError,
    showCc,
    setShowCc,
    isReply,
    fixedText,
    isMessageEmpty,
    // Refs
    refs: {
      fileSelectRef,
      emojiPickerRef,
      noteWrapRef,
      mentionInputRef,
      inputRef,
      editorRef,
    },
    // Sub-hooks
    attachmentState,
    signatureState,
    mentionState: {
      ...mentionState,
      message,
      isEmojiPickerVisible,
      setEmojiPickerVisible,
      setEmojiAnchorEl,
      emojiAnchorEl,
    },
    // AI Modal
    aiModal: {
      isOpen: isGenerateTxtModalOpen,
      setIsOpen: setIsGenerateTxtModalOpen,
      messageBeforeTransform,
      tranformType,
      resetTransformStates: () => {
        setMessageBeforeTransform(null);
        setTranformType(null);
      },
    },
    // Handlers
    handleSendMessage,
    menuClickHandler,
    clearValues,
    // Helpers
    settings,
    validateEmailBody,
  };
}
