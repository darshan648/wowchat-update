import { Controller } from 'react-hook-form';

import { Box } from '@mui/material';

import { MentionInput } from 'src/components/mention-input';

type PrivateNotePanelProps = {
  control: any;
  noteWrapRef: any;
  mentionInputRef: any;
  inputRef: any;
  suggestions: any;
  setEmojiAnchorEl: (el: HTMLElement | null) => void;
  setEmojiPickerVisible: (visible: any) => void;
  mentionsHandler: (mentions: any) => void;
  handleSendMessage: (event: any) => void;
  isSendEmailLoading: boolean;
  watchPrivateNote: string;
  aiResponseHandler: any;
  generatedText: any;
  isFetchingAIReply: boolean;
  insertBtnHandler: any;
  clearGeneratedText: any;
  cancelAIRequest: any;
  onClose: () => void;
};

export function PrivateNotePanel({
  control,
  noteWrapRef,
  mentionInputRef,
  inputRef,
  suggestions,
  setEmojiAnchorEl,
  setEmojiPickerVisible,
  mentionsHandler,
  handleSendMessage,
  isSendEmailLoading,
  watchPrivateNote,
  aiResponseHandler,
  generatedText,
  isFetchingAIReply,
  insertBtnHandler,
  clearGeneratedText,
  cancelAIRequest,
  onClose,
}: PrivateNotePanelProps) {
  return (
    <Controller
      name="privateNote"
      control={control}
      render={({ field }) => (
        <Box ref={noteWrapRef} sx={{ position: 'relative' }}>
          <MentionInput
            ref={mentionInputRef}
            name="privateNote"
            channelType="EMAIL"
            inputRef={inputRef}
            message={field.value ?? ''}
            isPrivateNote
            suggestions={suggestions}
            emojiPopupHandler={() => {
              if (noteWrapRef.current) setEmojiAnchorEl(noteWrapRef.current);
              setEmojiPickerVisible((prev: boolean) => !prev);
            }}
            handleSelectionChange={() => {}}
            handleChangeMessage={(event, newValue, newPlainTextValue, mentions) => {
              mentionsHandler(mentions);
              field.onChange(newValue);
            }}
            handleSendMessage={handleSendMessage}
            handleSent={() => {}}
            handleDisableSendBtn={() => isSendEmailLoading || watchPrivateNote === ''}
            handleAttach={() => {}}
            handlePaste={() => {}}
            handleCancelMedia={() => {}}
            privateNoteToggler={onClose}
            isSendMessageLoading={isSendEmailLoading}
            isInputDisabled={isSendEmailLoading}
            // AI
            aiResponseHandler={aiResponseHandler}
            generatedText={generatedText}
            isFetchingAIReply={isFetchingAIReply}
            insertBtnHandler={insertBtnHandler}
            clearGeneratedText={clearGeneratedText}
            cancelAIRequest={cancelAIRequest}
          />
        </Box>
      )}
    />
  );
}
