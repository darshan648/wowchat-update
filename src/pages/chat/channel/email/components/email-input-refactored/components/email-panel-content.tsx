import { varAlpha } from 'minimal-shared/utils';

import { Box, useTheme, Typography, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import { EmailEditor } from './email-editor';
import { EmailRecipientFields } from './email-recipient-fields';
import { EmailAttachmentsList } from './email-attachments-list';

type EmailPanelContentProps = {
  control: any;
  errors: any;
  recipients: any;
  showCc: boolean;
  onToggleCc: () => void;
  isReply: boolean;
  fixedText: string;
  onClose: () => void;
  // Editor props
  editorVisible: boolean;
  editorContent: string;
  setEditorContent: (content: string) => void;
  editorError: boolean;
  methods: any;
  editorRef: any;
  handleFileSelect: () => void;
  toggleSignature: () => void;
  signatureAdded: boolean;
  fileInputRef: any;
  handleFilesChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  validateEmailBody: (body: string) => boolean;
  direction?: 'left' | 'right';
  // Attachment props
  attachments: any[];
  handleFileRemove: (index: number) => void;
  // Header Props
  title: string;
};

export function EmailPanelContent({
  control,
  errors,
  recipients,
  showCc,
  onToggleCc,
  isReply,
  fixedText,
  onClose,
  editorVisible,
  editorContent,
  setEditorContent,
  editorError,
  methods,
  editorRef,
  handleFileSelect,
  toggleSignature,
  signatureAdded,
  fileInputRef,
  handleFilesChange,
  attachments,
  handleFileRemove,
  title,
  validateEmailBody,
  direction,
}: EmailPanelContentProps) {
  const theme = useTheme();

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Sticky Header */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1.25,
          borderBottom: `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.12)}`,
          bgcolor: 'background.paper',
        }}
      >
        <Typography sx={{ fontWeight: 700, fontSize: 16 }} noWrap>
          {title}
        </Typography>

        <IconButton size="small" onClick={onClose}>
          <Iconify icon="mingcute:close-line" width={22} />
        </IconButton>
      </Box>

      {/* Scrollable Content */}
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        <EmailRecipientFields
          control={control}
          errors={errors}
          recipients={recipients}
          showCc={showCc}
          onToggleCc={onToggleCc}
          isReply={isReply}
          fixedText={fixedText}
        />

        <EmailAttachmentsList attachments={attachments} onRemove={handleFileRemove} />

        <EmailEditor
          editorVisible={editorVisible}
          editorContent={editorContent}
          setEditorContent={setEditorContent}
          editorError={editorError}
          methods={methods}
          editorRef={editorRef}
          handleFileSelect={handleFileSelect}
          toggleSignature={toggleSignature}
          signatureAdded={signatureAdded}
          fileInputRef={fileInputRef}
          handleFilesChange={handleFilesChange}
          validateEmailBody={validateEmailBody}
          direction={direction}
        />
      </Box>
    </Box>
  );
}
