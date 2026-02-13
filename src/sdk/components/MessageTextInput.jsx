import EmojiPicker from 'emoji-picker-react';
import { useRef, useState, useEffect } from 'react';

import { Box, Tooltip, useTheme, InputBase, IconButton, Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';

function MessageTextInput({
  message,
  setMessage,
  disabled,
  isRecentMessage,
  selectedTemplate,
  handleChangeFile,
  handleSend,
  fileSelecetRef,
  TamplateDiaLog,
  handleAttach,
  hasTemplate = false,
  hasFileTemplate = false,
  hasEmoji = true,
}) {
  const MAX_MESSAGE_LENGTH = 500;

  const [isEmojiPickerVisible, setEmojiPickerVisible] = useState(false);
  const inputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const theme = useTheme();

  const isRTL = theme.direction === 'rtl';

  const handleEmojiSelect = (emoji) => {
    setMessage((prev) => prev + emoji.emoji);
  };

  const handleClickTemplate = () => {
    TamplateDiaLog.onTrue();
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            handleChangeFile({
              fileContent: reader.result,
              fileName: file.name,
              isCustom: false,
            });
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setEmojiPickerVisible(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const actionButtons = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'row',
        alignSelf: 'center',
      }}
    >
      <IconButton id="chat-modal-btn" title="send" onClick={handleSend} disabled={!message.trim()}>
        <Iconify
          icon="wpf-sent"
          width={16}
          sx={{
            transform: isRTL ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s ease',
          }}
        />
      </IconButton>

      {hasEmoji && (
        <IconButton
          id="chat-modal-btn"
          onClick={() => setEmojiPickerVisible(!isEmojiPickerVisible)}
          disabled={!isRecentMessage || selectedTemplate}
          title="Emoji"
        >
          <Iconify icon="eva:smiling-face-fill" />
        </IconButton>
      )}

      {hasTemplate && (
        <Tooltip title="Templates" placement="top">
          <IconButton onClick={handleClickTemplate}>
            <Iconify icon="ic:outline-post-add" />
          </IconButton>
        </Tooltip>
      )}

      {hasFileTemplate && (
        <IconButton onClick={handleAttach} title="Attach">
          <Iconify icon="eva:attach-2-fill" />
        </IconButton>
      )}
    </Box>
  );

  return (
    <>
      <Typography
        variant="caption"
        sx={{
          color: message.length === MAX_MESSAGE_LENGTH ? 'error.main' : 'text.secondary',
          mx: 1,
          mb: 0.5,
          display: 'block',
          textAlign: isRTL ? 'right' : 'left',
        }}
      >
        {message.length}/{MAX_MESSAGE_LENGTH}
      </Typography>

      <InputBase
        multiline
        value={message}
        onChange={(e) => {
          const value = e.target.value;
          if (value.length <= MAX_MESSAGE_LENGTH) {
            setMessage(value);
          } else {
            setMessage(value.slice(0, MAX_MESSAGE_LENGTH));
          }
        }}
        placeholder="Type a message..."
        inputRef={inputRef}
        onPaste={handlePaste}
        dir={theme.direction}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        startAdornment={isRTL && actionButtons}
        endAdornment={!isRTL && actionButtons}
        inputProps={{
          disabled,
          dir: isRTL ? 'rtl' : 'ltr',
          style: {
            textAlign: isRTL ? 'right' : 'left',
            height: '30px',
          },
        }}
        sx={{
          px: 1,
          alignItems: 'flex-start',
          direction: theme.direction,
          '& .MuiInputBase-inputMultiline': {
            padding: '0px 8px',
            whiteSpace: 'pre-wrap',
            overflowY: 'auto !important',
            maxHeight: 80,
            lineHeight: 1.5,
            textAlign: isRTL ? 'right' : 'left',
            direction: theme.direction,
            borderRadius: '4px !important',
            marginInline: '5px',
          },
        }}
      />

      {isEmojiPickerVisible && (
        <div
          ref={emojiPickerRef}
          style={{
            position: 'absolute',
            zIndex: 100,
            bottom: '8%',
            [isRTL ? 'left' : 'right']: '25px',
          }}
        >
          <EmojiPicker
            onEmojiClick={handleEmojiSelect}
            height="300px"
            previewConfig={{ showPreview: false }}
            skinTonesDisabled
            theme={theme.palette.mode}
          />
        </div>
      )}

      <input
        type="file"
        ref={fileSelecetRef}
        style={{ display: 'none' }}
        onChange={(event) => {
          const file = event.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = () => {
              handleChangeFile({
                fileContent: reader.result,
                fileName: file.name,
                isCustom: false,
              });
            };
            reader.readAsDataURL(file);
          }
        }}
      />
    </>
  );
}

export default MessageTextInput;
