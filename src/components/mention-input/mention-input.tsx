import './mention-input.css';

import type { SuggestionDataItem, OnChangeHandlerFunc } from 'react-mentions';

import { Mention, MentionsInput } from 'react-mentions';
import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';

import {
  Box,
  alpha,
  Paper,
  Avatar,
  Tooltip,
  useTheme,
  MenuItem,
  IconButton,
  ListItemText,
  useMediaQuery,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { AIAssistButton, GenerateTextSection } from 'src/components/mention-input/components';

import type { actionName } from './types';
import type { aiResponseHandlerType } from './useMentionInput';

interface CustomSuggestionData extends SuggestionDataItem {
  isUser: boolean;
}

export interface MentionInputHandle {
  /** Insert plain text at the current caret in the underlying textarea */
  insertTextAtCaret: (text: string) => void;
}

interface IMentionsInputFieldProps {
  name: string;
  channelType: string;
  suggestions: CustomSuggestionData[];
  inputRef?: React.RefObject<HTMLTextAreaElement>;
  message: string;
  isPrivateNote: boolean;
  emojiPopupHandler: () => void;
  handleAttach: () => void;
  handleSent: () => void;
  handleDisableSendBtn: () => boolean;
  handleCancelMedia: () => void;
  handleChangeMessage: OnChangeHandlerFunc; // (event, newMarkup, newPlain, mentions)
  handleSelectionChange: () => void;
  handleSendMessage: (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  privateNoteToggler: () => void;
  isTemplateModalOpen?: boolean;
  handleTemplateBtnClick?: (event: React.MouseEvent<HTMLButtonElement>) => Promise<void>;
  inputPlaceholder?: string | undefined;
  isInputDisabled?: boolean;
  isEmojiBtnDisabled?: boolean;
  isAttachBtnDisabled?: boolean;
  disabled?: boolean;
  isErrorMsg?: boolean;
  isSendMessageLoading?: boolean;
  isPrivateBtnDisabled?: boolean;
  aiResponseHandler?: (params: aiResponseHandlerType) => Promise<void>;
  generatedText?: string;
  isFetchingAIReply?: boolean;
  insertBtnHandler?: () => void;
  clearGeneratedText?: () => void;
  cancelAIRequest?: () => void;
  isAIButtonsDisabled?: boolean;
  selectedConversationId?: string | null;
  clearInput?: () => void;
}

export const MentionInput = forwardRef<MentionInputHandle, IMentionsInputFieldProps>(
  (
    {
      name,
      channelType,
      inputRef,
      message,
      isPrivateNote,
      suggestions,
      emojiPopupHandler,
      handleAttach,
      handleSent,
      handleDisableSendBtn,
      handleCancelMedia,
      handleChangeMessage,
      handleSelectionChange,
      handleSendMessage,
      handlePaste,
      privateNoteToggler,
      isTemplateModalOpen,
      handleTemplateBtnClick,
      inputPlaceholder,
      isInputDisabled = false,
      isEmojiBtnDisabled = false,
      isAttachBtnDisabled = false,
      disabled = false,
      isErrorMsg = false,
      isSendMessageLoading = false,
      isPrivateBtnDisabled = false,
      aiResponseHandler = async () => {},
      generatedText = '',
      isFetchingAIReply = false,
      insertBtnHandler = () => {},
      clearGeneratedText = () => {},
      cancelAIRequest = () => {},
      isAIButtonsDisabled = false,
      selectedConversationId = null,
      clearInput = () => {},
    },
    ref
  ) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const { t } = useTranslate('translation');

    const innerRef = useRef<HTMLTextAreaElement | null>(null);
    const messageLock = useRef(false);

    const [isGenerateTxtModalOpen, setIsGenerateTxtModalOpen] = useState(false);
    const [messageBeforeTransform, setMessageBeforeTransform] = useState<string | null>(null);
    const [tranformType, setTranformType] = useState<actionName>(null);

    const menuClickHandler = (menu: actionName) => {
      switch (menu) {
        case 'helpMeWrite': {
          setIsGenerateTxtModalOpen(true);
          break;
        }
        default:
          setMessageBeforeTransform(message); // or generatedText
          setTranformType(menu);
          setIsGenerateTxtModalOpen(true);
          break;
      }
    };

    const resetTransformStates = () => {
      setMessageBeforeTransform(null);
      setTranformType(null);
    };

    useImperativeHandle(ref, () => ({
      insertTextAtCaret: (text: string) => {
        const el = innerRef.current;
        if (!el) return;

        const start = el.selectionStart ?? 0;
        const end = el.selectionEnd ?? 0;

        const before = el.value.slice(0, start);
        const after = el.value.slice(end);
        const nextPlain = before + text + after;

        // Use the native setter so React sees this as a real input change
        const proto = Object.getOwnPropertyDescriptor(
          window.HTMLTextAreaElement.prototype,
          'value'
        );
        proto?.set?.call(el, nextPlain);

        const ev = new Event('input', { bubbles: true });
        el.dispatchEvent(ev);

        // restore focus & caret
        requestAnimationFrame(() => {
          el.focus();
          const caret = start + text.length;
          el.setSelectionRange(caret, caret);
        });
      },
    }));

    useEffect(() => {
      if (!isSendMessageLoading) {
        messageLock.current = false; // unlock once RTK is done
      }
    }, [isSendMessageLoading]);

    useEffect(() => {
      if (selectedConversationId) {
        resetTransformStates();
        clearGeneratedText();
        setIsGenerateTxtModalOpen(false);
        clearInput();
      }
    }, [selectedConversationId]);

    const renderTemplateBtn = () => (
      <IconButton
        id="demo-positioned-button"
        aria-controls={isTemplateModalOpen ? 'demo-positioned-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={isTemplateModalOpen ? 'true' : undefined}
        onClick={handleTemplateBtnClick}
      >
        <Tooltip title={t('TEMPLATES')} placement="top">
          <Iconify icon="ic:outline-post-add" />
        </Tooltip>
      </IconButton>
    );

    if (isGenerateTxtModalOpen) {
      return (
        <GenerateTextSection
          t={t}
          setIsGenerateTxtModalOpen={setIsGenerateTxtModalOpen}
          aiResponseHandler={aiResponseHandler}
          generatedText={generatedText}
          isFetchingAIReply={isFetchingAIReply}
          insertBtnHandler={insertBtnHandler}
          clearGeneratedText={clearGeneratedText}
          messageBeforeTransform={messageBeforeTransform}
          transformMessageMode={tranformType}
          resetTransformStates={resetTransformStates}
          cancelAIRequest={cancelAIRequest}
        />
      );
    }

    return (
      <Paper
        variant="outlined"
        sx={{
          p: 1,
          borderRadius: 2,
          backgroundColor: isPrivateNote
            ? alpha(theme.palette.warning.main, 0.35)
            : theme.palette.background.paper,
          ...(isPrivateNote && { borderColor: theme.palette.warning.light }),
          position: 'relative',
          m: 1.5,
          mt: 0,
          transition: 'background-color 0.3s ease',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
        }}
      >
        <MentionsInput
          name={name}
          id={name}
          value={message} // <- markup value from parent
          inputRef={(el: HTMLTextAreaElement | null) => {
            innerRef.current = el;
            if (inputRef) (inputRef as any).current = el;
          }}
          onChange={(event, newValue, newPlainTextValue, mentions) => {
            // Parent will update `message` (markup) in state/RHF
            handleChangeMessage(event, newValue, newPlainTextValue, mentions);
            handleSelectionChange();
          }}
          // onKeyUp={(event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
          //   handleSendMessage(event);
          //   handleSelectionChange();
          // }}
          onKeyDown={(event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            if (
              event.key === 'Enter' &&
              !event.shiftKey &&
              !isSendMessageLoading &&
              !messageLock.current
            ) {
              event.preventDefault();
              messageLock.current = true;
              handleSendMessage(event);
            }
          }}
          className={`custom-mentions ${isPrivateNote ? 'private-note' : ''} ${isErrorMsg ? 'placeholder-red' : ''}`}
          onMouseUp={handleSelectionChange}
          onSelect={handleSelectionChange}
          onPaste={handlePaste}
          placeholder={
            inputPlaceholder
              ? inputPlaceholder
              : isPrivateNote
                ? t('TYPE_@_MENTION')
                : t('TYPE_MSG')
          }
          disabled={isInputDisabled || isFetchingAIReply}
        >
          <Mention
            trigger="@"
            data={isPrivateNote ? suggestions : []}
            appendSpaceOnAdd
            style={{
              // Mention highlight (when @user is inserted in the text)
              backgroundColor:
                theme.palette.mode === 'dark'
                  ? theme.palette.warning.dark
                  : theme.palette.warning.main,
              color:
                theme.palette.mode === 'dark'
                  ? theme.palette.getContrastText(theme.palette.warning.dark)
                  : theme.palette.getContrastText(theme.palette.warning.main),

              // Suggestions dropdown (react-mentions generates `.custom-mentions__suggestions`)
            }}
            renderSuggestion={(suggestion, search, highlightedDisplay, index, focused) => (
              <MenuItem
                key={index}
                className="suggestion-item"
                sx={(theme5) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 1.5,
                  py: 1,
                  borderRadius: 1,
                  transition: 'background-color 0.2s ease, transform 0.1s ease',

                  // Focused / hovered state
                  backgroundColor: focused
                    ? theme5.palette.mode === 'dark'
                      ? alpha(theme5.palette.primary.main, 0.25)
                      : alpha(theme5.palette.primary.main, 0.15)
                    : 'transparent',

                  '&:hover': {
                    backgroundColor:
                      theme5.palette.mode === 'dark'
                        ? alpha(theme5.palette.primary.main, 0.2)
                        : alpha(theme5.palette.primary.main, 0.1),
                  },
                })}
              >
                <Avatar
                  sx={(theme4) => ({
                    width: 32,
                    height: 32,
                    fontSize: 14,
                    fontWeight: 600,
                    bgcolor:
                      theme4.palette.mode === 'dark'
                        ? alpha(theme4.palette.primary.main, 0.35)
                        : alpha(theme4.palette.primary.main, 0.25),
                    color: theme4.palette.common.black,
                  })}
                >
                  {suggestion.display?.charAt(0)}
                </Avatar>

                <ListItemText
                  primary={highlightedDisplay}
                  secondary={(suggestion as CustomSuggestionData).isUser ? t('USER') : t('TEAM')}
                  slotProps={{
                    primary: {
                      sx: {
                        typography: 'body2',
                        fontWeight: 500,
                        color: (theme3) => theme3.palette.common.black,
                      },
                    },
                    secondary: {
                      sx: {
                        typography: 'caption',
                        color: (theme2) => theme2.palette.text.secondary,
                      },
                    },
                  }}
                />
              </MenuItem>
            )}
          />
        </MentionsInput>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: { xs: 0.5, sm: 0 },
            '& .MuiIconButton-root': {
              padding: { xs: '6px', sm: '8px' },
            },
          }}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0, sm: 0 } }}>
            <IconButton
              onClick={emojiPopupHandler}
              disabled={isEmojiBtnDisabled || isFetchingAIReply}
            >
              <Tooltip title={t('EMOJI')} placement="top">
                <Iconify icon="eva:smiling-face-fill" />
              </Tooltip>
            </IconButton>

            {!isPrivateNote && !['LIVE_CHAT', 'EMAIL', 'SMS'].includes(channelType) && (
              <IconButton
                onClick={handleAttach}
                disabled={isAttachBtnDisabled || isFetchingAIReply}
              >
                <Tooltip title={t('ATTACH')} placement="top">
                  <Iconify icon="eva:attach-2-fill" />
                </Tooltip>
              </IconButton>
            )}
            {channelType === 'WHATSAPP' && !isPrivateNote && renderTemplateBtn()}
            {channelType === 'LINE' && !isPrivateNote && renderTemplateBtn()}
            <IconButton
              onClick={privateNoteToggler}
              sx={(theme1) => ({
                backgroundColor: isPrivateNote
                  ? alpha(theme1.palette.warning.main, 0.3)
                  : 'transparent',
                '&:hover': {
                  backgroundColor: isPrivateNote
                    ? alpha(theme1.palette.warning.main, 0.45)
                    : theme1.palette.action.hover,
                },
              })}
              disabled={(!!inputPlaceholder && !isPrivateBtnDisabled) || isFetchingAIReply}
            >
              <Tooltip title={t('PRIVATE_NOTE')} placement="top">
                <Iconify icon="material-symbols:lock-outline" />
              </Tooltip>
            </IconButton>

            {/* AI Assist Button */}
            <AIAssistButton
              t={t}
              isFetchingAIReply={isFetchingAIReply}
              isSendMessageLoading={isSendMessageLoading}
              aiResponseHandler={aiResponseHandler}
              menuClickHandler={menuClickHandler}
              selectedMenu={tranformType}
              message={message}
              isAIButtonsDisabled={isAIButtonsDisabled}
              compact={isMobile}
            />
          </Box>
          <Box>
            <IconButton
              type={isPrivateNote && channelType === 'EMAIL' ? 'submit' : undefined}
              onClick={() => {
                handleSent();
                handleCancelMedia();
              }}
              disabled={handleDisableSendBtn() || isFetchingAIReply}
            >
              <Tooltip title={t('SEND')} placement="top">
                <Iconify icon="wpf-sent" width={16} />
              </Tooltip>
            </IconButton>
          </Box>
        </Box>
      </Paper>
    );
  }
);

MentionInput.displayName = 'MentionInput';
