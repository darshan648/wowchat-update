import EmojiPicker from 'emoji-picker-react';

import Box from '@mui/material/Box';
import InputBase from '@mui/material/InputBase';
import IconButton from '@mui/material/IconButton';
import { Tooltip, useTheme } from '@mui/material';

import { useTranslate } from 'src/locales';
import { TemplateDialog } from 'src/pages/chat/components/shared/dialogs/template-dialog';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

interface LineMessageInputUIProps {
  // Refs
  inputRef: React.RefObject<HTMLInputElement>;
  emojiPickerRef: React.RefObject<HTMLDivElement>;
  fileSelecetRef: any;
  // State
  message: string;
  isEmojiPickerVisible: boolean;
  setEmojiPickerVisible: (value: boolean) => void;
  templates: any[];
  isTextSelected: boolean;
  isRecentMessage: boolean;
  // Props from parent
  selectedTemplate: any;
  selectedQuotedMessage: any;
  handleCancelQuotedMessage: () => void;
  TamplateDiaLog: any;
  handleChangeFile: (fileData: {
    fileContent: string;
    fileName: string;
    isCustom: boolean;
  }) => void;
  handleSelectTemplate: (value: any) => void;
  // Handlers from hook
  formatSelectedText: (formatType: 'bold' | 'italic' | 'strikethrough') => void;
  handleChangeMessage: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleSendMessage: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  handleSent: () => void;
  handleClickTemplate: (event: React.MouseEvent<HTMLButtonElement>) => void;
  handleCloseTamplate: () => void;
  handleEmojiSelect: (emoji: any) => void;
  getFilteredTamplates: (query: string) => void;
  handleScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  handleSelectionChange: () => void;
  handleDisableInput: () => boolean;
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  handleAttach: () => void;
  isTemplateLoading: boolean;
}

export function LineMessageInputUI({
  inputRef,
  emojiPickerRef,
  fileSelecetRef,
  message,
  isEmojiPickerVisible,
  setEmojiPickerVisible,
  templates,
  isTextSelected,
  isRecentMessage,
  selectedTemplate,
  selectedQuotedMessage,
  handleCancelQuotedMessage,
  TamplateDiaLog,
  handleChangeFile,
  handleSelectTemplate,
  formatSelectedText,
  handleChangeMessage,
  handleSendMessage,
  handleSent,
  handleClickTemplate,
  handleCloseTamplate,
  handleEmojiSelect,
  getFilteredTamplates,
  handleScroll,
  handleSelectionChange,
  handleDisableInput,
  handlePaste,
  handleAttach,
  isTemplateLoading,
}: LineMessageInputUIProps) {
  const theme = useTheme();
  const { t } = useTranslate('translation');

  return (
    <>
      {isTextSelected && !isEmojiPickerVisible && isRecentMessage && !selectedTemplate && (
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            mb: 1,
            position: 'absolute',
            bottom: (inputRef.current?.getBoundingClientRect().height || 0) + 15,
            left: 25,
            zIndex: 99999,
          }}
        >
          <IconButton
            onClick={() => formatSelectedText('bold')}
            sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
          >
            <Iconify icon="carbon:text-bold" />
          </IconButton>
          <IconButton
            onClick={() => formatSelectedText('italic')}
            sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
          >
            <Iconify icon="carbon:text-italic" />
          </IconButton>
          <IconButton
            onClick={() => formatSelectedText('strikethrough')}
            sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
          >
            <Iconify icon="carbon:text-strikethrough" />
          </IconButton>
        </Box>
      )}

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

      <InputBase
        multiline
        name="chat-message"
        id="chat-message-input"
        value={message}
        onKeyUp={(event: React.KeyboardEvent<HTMLInputElement>) => {
          handleSendMessage(event);
          handleSelectionChange();
        }}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
          handleChangeMessage(event);
          handleSelectionChange();
        }}
        onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSendMessage(event);
          }
        }}
        onMouseUp={handleSelectionChange}
        onSelect={handleSelectionChange}
        onPaste={handlePaste}
        inputRef={inputRef}
        inputProps={{
          sx: {
            '&::placeholder': {
              color: 'default',
            },
          },
        }}
        startAdornment={
          <IconButton
            onClick={() => setEmojiPickerVisible(!isEmojiPickerVisible)}
            disabled={isRecentMessage === false || selectedTemplate}
          >
            <Tooltip title={t('EMOJI')} placement="top">
              <Iconify icon="eva:smiling-face-fill" />
            </Tooltip>
          </IconButton>
        }
        endAdornment={
          <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
            <IconButton
              onClick={() => {
                handleSent();
              }}
              disabled={handleDisableInput()}
            >
              <Tooltip title={t('SEND')} placement="top">
                <Iconify icon="wpf-sent" width={16} />
              </Tooltip>
            </IconButton>

            <IconButton id="demo-positioned-button" onClick={handleClickTemplate}>
              <Tooltip title={t('TEMPLATES')} placement="top">
                <Iconify icon="ic:outline-post-add" />
              </Tooltip>
            </IconButton>

            <IconButton onClick={handleAttach}>
              <Tooltip title={t('ATTACH')} placement="top">
                <Iconify icon="eva:attach-2-fill" />
              </Tooltip>
            </IconButton>
          </Box>
        }
        sx={[
          (theme1) => ({
            px: 1,
            minHeight: 56,
            maxHeight: 100,
            flexShrink: 0,
            borderTop: `solid 1px ${theme1.vars.palette.divider}`,
            display: 'flex',
            alignItems: 'center',
            '& .MuiInputBase-inputMultiline': {
              maxHeight: '100px',
              overflowY: 'auto !important',
              padding: '8px',
              boxSizing: 'border-box',
              whiteSpace: 'pre-wrap',
            },
          }),
        ]}
      />

      {isEmojiPickerVisible && (
        <div
          ref={emojiPickerRef}
          style={{ position: 'absolute', zIndex: 100, bottom: '8%', left: '25px' }}
        >
          <EmojiPicker
            onEmojiClick={handleEmojiSelect}
            height="300px"
            previewConfig={{ showPreview: false }}
            skinTonesDisabled
            theme={theme.palette.mode === 'dark' ? ('dark' as any) : ('light' as any)}
          />
        </div>
      )}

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
}
