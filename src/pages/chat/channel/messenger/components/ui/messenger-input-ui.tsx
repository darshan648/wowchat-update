import EmojiPicker from 'emoji-picker-react';

import Box from '@mui/material/Box';
import { Popper, useTheme, IconButton, CircularProgress, ClickAwayListener } from '@mui/material';

import { useTranslate } from 'src/locales';
import { TemplateDialog } from 'src/pages/chat/components/shared/dialogs/template-dialog';
import { FormattingToolbar } from 'src/pages/chat/components/shared/input/formatting-toolbar';
import { ChatQuotedMessageBody } from 'src/pages/chat/components/shared/message/chat-quoted-message-body';

import { MentionInput } from 'src/components/mention-input';

// ----------------------------------------------------------------------

interface MessengerInputUIProps {
  // Refs
  inputRef: React.RefObject<HTMLTextAreaElement>;
  emojiPickerRef: React.RefObject<HTMLDivElement>;
  fileSelecetRef: any;
  // State
  message: string;
  isEmojiPickerVisible: boolean;
  setEmojiPickerVisible: (value: boolean | ((prev: boolean) => boolean)) => void;
  templates: any[];
  messageSendLoader: boolean;
  isTextSelected: boolean;
  // Props from parent
  selectedTemplate: any;
  selectedQuotedMessage: any;
  handleCancelQuotedMessage: () => void;
  channelType: string;
  isSendMessageLoading: boolean;
  selectedConversationId: string | null;
  handleChangeFile: (fileData: {
    fileContent: string;
    fileName: string;
    isCustom: boolean;
  }) => void;
  recipients: any;
  handleSelectTemplate: (value: any) => void;
  TamplateDiaLog: any;
  // Mention input props
  isPrivateNote: boolean;
  suggestions: any[];
  privateNoteToggler: () => void;
  generatedText: string;
  isFetchingAIReply: boolean;
  // Handlers from hook
  formatSelectedText: (formatType: 'bold' | 'italic' | 'strikethrough') => void;
  handleChangeMessage: any;
  handleSendMessage: any;
  handleSent: () => void;
  handleDisableInput: () => boolean;
  handleAttach: () => void;
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleCancelMedia: () => void;
  handleClickTemplate: (event: React.MouseEvent<HTMLButtonElement>) => Promise<void>;
  aiResponseHandler: (params: {
    type?: 'ai-assist' | 'generate-text' | 'transform-message';
    promptText?: string;
    mode?: 'polish' | 'formalize' | 'elaborate' | 'shorten' | 'helpMeWrite';
  }) => Promise<void>;
  insertBtnHandler: () => void;
  clearGeneratedText: () => void;
  cancelAIRequest: () => void;
  clearInput: () => void;
  handleSelectionChange: () => void;
  handleEmojiSelect: (emoji: any) => void;
  handleCloseTamplate: () => void;
  handleScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  getFilteredTamplates: (query: string) => void;
  isTemplateLoading: boolean;
}

export function MessengerInputUI({
  inputRef,
  emojiPickerRef,
  fileSelecetRef,
  message,
  isEmojiPickerVisible,
  setEmojiPickerVisible,
  templates,
  messageSendLoader,
  isTextSelected,
  selectedTemplate,
  selectedQuotedMessage,
  handleCancelQuotedMessage,
  channelType,
  isSendMessageLoading,
  selectedConversationId,
  handleChangeFile,
  recipients,
  handleSelectTemplate,
  TamplateDiaLog,
  isPrivateNote,
  suggestions,
  privateNoteToggler,
  generatedText,
  isFetchingAIReply,
  formatSelectedText,
  handleChangeMessage,
  handleSendMessage,
  handleSent,
  handleDisableInput,
  handleAttach,
  handlePaste,
  handleCancelMedia,
  handleClickTemplate,
  aiResponseHandler,
  insertBtnHandler,
  clearGeneratedText,
  cancelAIRequest,
  clearInput,
  handleSelectionChange,
  handleEmojiSelect,
  handleCloseTamplate,
  handleScroll,
  getFilteredTamplates,
  isTemplateLoading,
}: MessengerInputUIProps) {
  const theme = useTheme();
  const { t } = useTranslate('translation');

  return (
    <>
      <FormattingToolbar
        isTextSelected={isTextSelected}
        isEmojiPickerVisible={isEmojiPickerVisible}
        isRecentMessage
        selectedTemplate={selectedTemplate}
        inputRef={inputRef}
        formatSelectedText={formatSelectedText}
      />

      {selectedQuotedMessage && (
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

      {messageSendLoader && (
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
            {t('MESSAGE_PERPAID')}
          </Box>
        </Box>
      )}

      <MentionInput
        name="chat-message"
        channelType={channelType}
        inputRef={inputRef}
        message={message}
        isPrivateNote={isPrivateNote}
        suggestions={suggestions}
        emojiPopupHandler={() => setEmojiPickerVisible((prev) => !prev)}
        handleSelectionChange={handleSelectionChange}
        handleChangeMessage={handleChangeMessage}
        handleSendMessage={handleSendMessage}
        handleSent={handleSent}
        handleDisableSendBtn={handleDisableInput}
        handleAttach={handleAttach}
        handlePaste={handlePaste}
        handleCancelMedia={handleCancelMedia}
        privateNoteToggler={privateNoteToggler}
        handleTemplateBtnClick={handleClickTemplate}
        isSendMessageLoading={isSendMessageLoading}
        isInputDisabled={isSendMessageLoading}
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
        accept={
          ['LINE', 'INSTAGRAM'].includes(recipients?.channel?.channelType)
            ? 'image/*,video/*'
            : undefined
        }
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
}
