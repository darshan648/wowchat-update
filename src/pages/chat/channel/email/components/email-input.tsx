import { useTheme } from '@mui/material/styles';
import { Box, Paper, useMediaQuery } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form';
import { Iconify } from 'src/components/iconify';
import { MobileBottomSheet } from 'src/components/mobile-bottomsheet';
import { CustomButton, GenerateTextSection } from 'src/components/mention-input/components';

import { useEmailForm } from './email-input-refactored/hooks/use-email-form';
import { PrivateNotePanel } from './email-input-refactored/components/private-note-panel';
import { EmailPanelContent } from './email-input-refactored/components/email-panel-content';

// ----------------------------------------------------------------------

type Props = {
  onCloseCompose?: () => void;
  handleSendEmail: (id: string, data: any) => void;
  selectedConversationId: string | null;
  recipients: any;
  loginApiData: any;
  emailListData: any;
  disabled?: boolean;
  updateConversationAssignee: (assignUsers: any, selectedChatId: string) => void;
  isSendEmailLoading: boolean;
  messages: any;
};

export function EmailInput({
  handleSendEmail,
  selectedConversationId,
  recipients,
  loginApiData,
  emailListData,
  updateConversationAssignee,
  isSendEmailLoading,
  messages,
}: Props) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { t } = useTranslate('translation');

  const {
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
    editorError,
    showCc,
    setShowCc,
    isReply,
    fixedText,
    // Refs
    refs,
    // Sub-hooks & Helpers
    attachmentState,
    signatureState,
    mentionState,
    aiModal,
    handleSendMessage,
    menuClickHandler,
    clearValues,
    settings,
    validateEmailBody,
  } = useEmailForm({
    recipients,
    loginApiData,
    emailListData,
    selectedConversationId,
    handleSendEmail,
    updateConversationAssignee,
    isSendEmailLoading,
    messages,
  });

  const { watch } = methods;

  return aiModal.isOpen ? (
    <GenerateTextSection
      t={t}
      setIsGenerateTxtModalOpen={aiModal.setIsOpen}
      aiResponseHandler={mentionState.aiResponseHandler}
      generatedText={mentionState.generatedText}
      isFetchingAIReply={mentionState.isFetchingAIReply}
      insertBtnHandler={mentionState.insertBtnHandler}
      clearGeneratedText={mentionState.clearGeneratedText}
      messageBeforeTransform={aiModal.messageBeforeTransform}
      transformMessageMode={aiModal.tranformType}
      resetTransformStates={aiModal.resetTransformStates}
      cancelAIRequest={mentionState.cancelAIRequest}
    />
  ) : (
    <Form
      methods={methods}
      onSubmit={handleSubmit(onSubmit)}
      style={{ width: '100%', boxShadow: 'rgba(0, 0, 0, 0.3) 0px -5px 5px -5px' }}
    >
      {/* GLOBAL CONTROL BAR */}
      {panel === 'none' && (
        <Box
          sx={{
            px: { xs: 1, sm: 2 },
            py: 1,
            mb: 1,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 1.5,
          }}
        >
          <CustomButton
            label={emailListData?.length > 0 ? t('REPLY_EMAIL') : t('COMPOSE_EMAIL')}
            startIcon={<Iconify icon="fluent:compose-24-filled" width={16} />}
            onClickHandler={() => {
              setPanel('email');
              methods.setValue('privateNote', '');
            }}
          />
          <CustomButton
            label={t('PRIVATE_NOTE')}
            startIcon={<Iconify icon="mdi:note-edit-outline" width={16} />}
            onClickHandler={() => setPanel('note')}
          />
        </Box>
      )}

      {/* EMAIL PANEL */}
      {(() => {
        const EmailPanelBodyComponent = (
          <EmailPanelContent
            title={
              emailListData?.length > 0 ? watch('subject') || t('REPLY_EMAIL') : t('COMPOSE_EMAIL')
            }
            control={control}
            errors={errors}
            recipients={recipients}
            showCc={showCc}
            onToggleCc={() => setShowCc(!showCc)}
            isReply={isReply}
            fixedText={fixedText}
            onClose={() => {
              setPanel('none');
              clearValues();
              if (mentionState.isFetchingAIReply) mentionState.cancelAIRequest();
            }}
            editorVisible={editorVisible}
            editorContent={editorContent}
            setEditorContent={setEditorContent}
            editorError={editorError}
            methods={methods}
            editorRef={refs.editorRef}
            handleFileSelect={() => refs.fileSelectRef.current?.click()}
            toggleSignature={signatureState.toggleSignature}
            signatureAdded={signatureState.signatureAdded}
            fileInputRef={refs.fileSelectRef}
            handleFilesChange={attachmentState.handleFilesChange}
            attachments={attachmentState.attachments}
            handleFileRemove={attachmentState.handleFileRemove}
            validateEmailBody={validateEmailBody}
            direction={settings.state.direction === 'ltr' ? 'left' : 'right'}
          />
        );

        if (!isMobile) {
          return (
            <Paper
              sx={{
                display: panel === 'email' ? 'flex' : 'none',
                flexDirection: 'column',
                width: '100%',
                minHeight: 200,
                overflow: 'visible',
              }}
            >
              {EmailPanelBodyComponent}
            </Paper>
          );
        }
        return (
          <MobileBottomSheet open={panel === 'email'} onClose={() => setPanel('none')}>
            {EmailPanelBodyComponent}
          </MobileBottomSheet>
        );
      })()}

      {/* PRIVATE NOTE PANEL */}
      {(() => {
        const PrivateNotePanelBodyComponent = (
          <PrivateNotePanel
            control={control}
            noteWrapRef={refs.noteWrapRef}
            mentionInputRef={refs.mentionInputRef}
            inputRef={refs.inputRef}
            suggestions={mentionState.suggestions}
            setEmojiAnchorEl={mentionState.setEmojiAnchorEl}
            setEmojiPickerVisible={mentionState.setEmojiPickerVisible}
            mentionsHandler={mentionState.mentionsHandler}
            handleSendMessage={handleSendMessage}
            isSendEmailLoading={isSendEmailLoading}
            watchPrivateNote={watch('privateNote') || ''}
            aiResponseHandler={mentionState.aiResponseHandler}
            generatedText={mentionState.generatedText}
            isFetchingAIReply={mentionState.isFetchingAIReply}
            insertBtnHandler={mentionState.insertBtnHandler}
            clearGeneratedText={mentionState.clearGeneratedText}
            cancelAIRequest={mentionState.cancelAIRequest}
            onClose={() => setPanel('none')}
          />
        );

        if (!isMobile) {
          return (
            <Paper
              sx={{
                display: panel === 'note' ? 'flex' : 'none',
                flexDirection: 'column',
                width: '100%',
                minHeight: 200,
                overflow: 'visible',
              }}
            >
              {PrivateNotePanelBodyComponent}
            </Paper>
          );
        }
        return (
          <MobileBottomSheet open={panel === 'note'} onClose={() => setPanel('none')}>
            {PrivateNotePanelBodyComponent}
          </MobileBottomSheet>
        );
      })()}
    </Form>
  );
}
