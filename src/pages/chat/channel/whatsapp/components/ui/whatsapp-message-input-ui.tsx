import { memo } from 'react';
import EmojiPicker from 'emoji-picker-react';

import Box from '@mui/material/Box';
import { Popper, useTheme, IconButton, CircularProgress, ClickAwayListener } from '@mui/material';

import { useTranslate } from 'src/locales';
import { TemplateDialog } from 'src/pages/chat/components/shared/dialogs/template-dialog';
import { FormattingToolbar } from 'src/pages/chat/components/shared/input/formatting-toolbar';
import { ChatQuotedMessageBody } from 'src/pages/chat/components/shared/message/chat-quoted-message-body';

import { MentionInput } from 'src/components/mention-input';

// ----------------------------------------------------------------------

interface WhatsAppMessageInputUIProps {
  // Props from parent
  disabled: boolean;
  selectedConversationId: string | null;
  handleChangeFile: (fileData: {
    fileContent: string;
    fileName: string;
    isCustom: boolean;
  }) => void;
  fileSelecetRef: any;
  selectedTemplate: any;
  selectedQuotedMessage: any;
  handleCancelQuotedMessage: () => void;
  isSendMessageLoading: boolean;
  TamplateDiaLog: any;
  handleSelectTemplate: (value: any) => void;
  recipients: any;
  // From hook
  inputRef: React.RefObject<HTMLTextAreaElement>;
  emojiPickerRef: React.RefObject<HTMLDivElement>;
  message: string;
  isEmojiPickerVisible: boolean;
  setEmojiPickerVisible: (value: boolean | ((prev: boolean) => boolean)) => void;
  templates: any[];
  messageSendLoader: boolean;
  isTextSelected: boolean;
  isRecentMessage: boolean;
  open: boolean;
  isPrivateNote: boolean;
  suggestions: any[];
  privateNoteToggler: () => void;
  isFetchingAIReply: boolean;
  generatedText: string;
  aiResponseHandler: any;
  insertBtnHandler: any;
  clearGeneratedText: any;
  cancelAIRequest: any;
  clearInput: () => void;
  handleSelectionChange: () => void;
  formatSelectedText: (formatType: 'bold' | 'italic' | 'strikethrough') => void;
  handleDisableInput: () => boolean;
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleSent: () => void;
  handleClick: (event: React.MouseEvent<HTMLButtonElement>) => Promise<void>;
  handleCloseTamplate: () => void;
  handleEmojiSelect: (emoji: any) => void;
  handleAttach: () => void;
  handleChangeMessage: any;
  handleSendMessage: any;
  handleScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  getFilteredTamplates: (query: string) => void;
  isTemplateLoading: boolean;
}

export const WhatsAppMessageInputUI = memo(function WhatsAppMessageInputUI({
  disabled,
  selectedConversationId,
  handleChangeFile,
  fileSelecetRef,
  selectedTemplate,
  selectedQuotedMessage,
  handleCancelQuotedMessage,
  isSendMessageLoading,
  TamplateDiaLog,
  handleSelectTemplate,
  recipients,
  inputRef,
  emojiPickerRef,
  message,
  isEmojiPickerVisible,
  setEmojiPickerVisible,
  templates,
  messageSendLoader,
  isTextSelected,
  isRecentMessage,
  open,
  isPrivateNote,
  suggestions,
  privateNoteToggler,
  isFetchingAIReply,
  generatedText,
  aiResponseHandler,
  insertBtnHandler,
  clearGeneratedText,
  cancelAIRequest,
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
  isTemplateLoading,
}: WhatsAppMessageInputUIProps) {
  const theme = useTheme();
  const { t } = useTranslate('translation');

  return (
    <>
      <FormattingToolbar
        isTextSelected={isTextSelected}
        isEmojiPickerVisible={isEmojiPickerVisible}
        isRecentMessage={isRecentMessage}
        selectedTemplate={selectedTemplate}
        inputRef={inputRef}
        formatSelectedText={formatSelectedText}
      />

      {selectedQuotedMessage && isRecentMessage && (
        <Box sx={{ borderRadius: 1, mt: 1, p: 1, position: 'relative', zIndex: '100000' }}>
          <Box
            sx={{
              borderLeft: `3px solid ${theme.palette.primary.main}`,
              pl: 1,
              bgcolor: theme.palette.action.hover,
              borderRadius: 1,
              maxHeight: 120,
              overflow: 'hidden',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <ChatQuotedMessageBody message={selectedQuotedMessage} me={false} />
            <Box sx={{ p: 1 }}>
              <IconButton
                size="small"
                onClick={handleCancelQuotedMessage}
                sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={14} height={14} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M6.4 19L5 17.6l5.6-5.6L5 6.4L6.4 5l5.6 5.6L17.6 5L19 6.4L13.4 12l5.6 5.6l-1.4 1.4l-5.6-5.6z"
                  />
                </svg>
              </IconButton>
            </Box>
          </Box>
        </Box>
      )}

      {selectedTemplate && messageSendLoader && (
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          height={44}
          sx={{
            borderRadius: 1,
            p: 1.5,
            position: 'relative',
            zIndex: 1000,
            m: 1.5,
            mb: 0.2,
            bgcolor: (theme1) =>
              theme1.palette.mode === 'dark' ? theme1.palette.grey[800] : theme1.palette.grey[100],
            color: (theme1) =>
              theme1.palette.mode === 'dark'
                ? theme1.palette.grey[200]
                : theme1.palette.text.primary,
            border: (theme1) =>
              `1px solid ${
                theme1.palette.mode === 'dark' ? theme1.palette.grey[700] : theme1.palette.divider
              }`,
            boxShadow: (theme1) =>
              theme1.palette.mode === 'dark'
                ? '0 0 6px rgba(255,255,255,0.08)'
                : '0 0 6px rgba(0,0,0,0.06)',
          }}
        >
          <CircularProgress
            size={18}
            thickness={4}
            sx={{
              color: (theme1) => theme1.palette.primary.main,
              mr: 1.5,
            }}
          />
          <Box
            component="span"
            sx={{
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            {t('TEMPLATE_MSG_PROCESSING')}...
          </Box>
        </Box>
      )}

      <MentionInput
        name="chat-message"
        inputRef={inputRef}
        channelType="WHATSAPP"
        message={message}
        isPrivateNote={isPrivateNote}
        suggestions={suggestions}
        emojiPopupHandler={() => setEmojiPickerVisible((prev) => !prev)}
        handleAttach={handleAttach}
        handleSent={handleSent}
        handleDisableSendBtn={handleDisableInput}
        isInputDisabled={isPrivateNote ? false : isRecentMessage === false || selectedTemplate}
        isErrorMsg={
          isPrivateNote
            ? false
            : isRecentMessage === false || (recipients && !recipients?.lastMessage)
        }
        isEmojiBtnDisabled={isPrivateNote ? false : isRecentMessage === false || selectedTemplate}
        isAttachBtnDisabled={isRecentMessage === false || selectedTemplate}
        handleCancelMedia={() => {}}
        handleChangeMessage={handleChangeMessage}
        handleSelectionChange={handleSelectionChange}
        handleSendMessage={handleSendMessage}
        handlePaste={handlePaste}
        privateNoteToggler={privateNoteToggler}
        isTemplateModalOpen={open}
        handleTemplateBtnClick={handleClick}
        inputPlaceholder={
          isPrivateNote
            ? undefined
            : (recipients && !recipients?.lastMessage) ||
                (!isRecentMessage && recipients && recipients?.lastMessage)
              ? t('24_HOURS_TEMPLATE_ERROR_MESSAGE')
              : messageSendLoader
                ? t('TEMPLATE_MSG_PROCESSING')
                : undefined
        }
        disabled={disabled}
        isSendMessageLoading={isSendMessageLoading}
        isPrivateBtnDisabled={recipients && !recipients?.lastMessage}
        isAIButtonsDisabled={
          isPrivateNote
            ? false
            : !!(
                (recipients && !recipients?.lastMessage) ||
                selectedTemplate ||
                (!isRecentMessage && recipients && recipients?.lastMessage)
              )
        }
        aiResponseHandler={aiResponseHandler}
        generatedText={generatedText}
        isFetchingAIReply={isFetchingAIReply}
        insertBtnHandler={insertBtnHandler}
        clearGeneratedText={clearGeneratedText}
        cancelAIRequest={cancelAIRequest}
        selectedConversationId={selectedConversationId}
        clearInput={clearInput}
      />

      <Popper
        open={isEmojiPickerVisible}
        anchorEl={inputRef.current}
        placement="top-start"
        disablePortal={false}
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 15],
            },
          },
        ]}
      >
        <ClickAwayListener onClickAway={() => setEmojiPickerVisible(false)}>
          <Box
            ref={emojiPickerRef}
            sx={{
              zIndex: 2000,
              boxShadow: 3,
              borderRadius: 1,
              bgcolor: 'background.paper',
            }}
          >
            <EmojiPicker
              onEmojiClick={handleEmojiSelect}
              height="300px"
              previewConfig={{ showPreview: false }}
              skinTonesDisabled
              theme={theme.palette.mode === 'dark' ? ('dark' as any) : ('light' as any)}
            />
          </Box>
        </ClickAwayListener>
      </Popper>

      <input
        type="file"
        ref={fileSelecetRef}
        style={{ display: 'none' }}
        onChange={(event: any) => {
          const file = event.target.files[0];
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
        }}
      />

      <TemplateDialog
        title={t('TAMPLATES')}
        open={TamplateDiaLog.value}
        onClose={handleCloseTamplate}
        handleScroll={handleScroll}
        onSelect={handleSelectTemplate}
        list={templates}
        getFilteredTamplates={getFilteredTamplates}
        loading={isTemplateLoading}
      />
    </>
  );
});
