import EmojiPicker from 'emoji-picker-react';

import Box from '@mui/material/Box';
import { Popper, useTheme, ClickAwayListener } from '@mui/material';

import { FormattingToolbar } from 'src/pages/chat/components/shared/input/formatting-toolbar';

import { MentionInput } from 'src/components/mention-input';

// ----------------------------------------------------------------------

interface LiveChatInputUIProps {
  channelType: string;
  selectedConversationId: string | null;
  isSendMessageLoading: boolean;
  // Refs
  inputRef: React.RefObject<HTMLTextAreaElement>;
  emojiPickerRef: React.RefObject<HTMLDivElement>;
  // State
  message: string;
  isEmojiPickerVisible: boolean;
  setEmojiPickerVisible: (value: boolean | ((prev: boolean) => boolean)) => void;
  isTextSelected: boolean;
  // Mention data
  isPrivateNote: boolean;
  suggestions: any;
  privateNoteToggler: () => void;
  isFetchingAIReply: boolean;
  generatedText: string;
  aiResponseHandler: any;
  insertBtnHandler: any;
  clearGeneratedText: any;
  cancelAIRequest: any;
  // Handlers
  formatSelectedText: (formatType: 'bold' | 'italic' | 'strikethrough') => void;
  handleChangeMessage: any;
  handleSendMessage: any;
  handleSent: () => void;
  handleEmojiSelect: (emoji: any) => void;
  handleSelectionChange: () => void;
  handleDisableInput: () => boolean;
  clearInput: () => void;
}

export function LiveChatInputUI({
  channelType,
  selectedConversationId,
  isSendMessageLoading,
  inputRef,
  emojiPickerRef,
  message,
  isEmojiPickerVisible,
  setEmojiPickerVisible,
  isTextSelected,
  isPrivateNote,
  suggestions,
  privateNoteToggler,
  isFetchingAIReply,
  generatedText,
  aiResponseHandler,
  insertBtnHandler,
  clearGeneratedText,
  cancelAIRequest,
  formatSelectedText,
  handleChangeMessage,
  handleSendMessage,
  handleSent,
  handleEmojiSelect,
  handleSelectionChange,
  handleDisableInput,
  clearInput,
}: LiveChatInputUIProps) {
  const theme = useTheme();

  return (
    <>
      <FormattingToolbar
        isTextSelected={isTextSelected}
        isEmojiPickerVisible={isEmojiPickerVisible}
        isRecentMessage
        selectedTemplate={null}
        inputRef={inputRef}
        formatSelectedText={formatSelectedText}
      />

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
        handleAttach={() => {}}
        handlePaste={() => {}}
        handleCancelMedia={() => {}}
        privateNoteToggler={privateNoteToggler}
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
    </>
  );
}
