import { Box } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Editor } from 'src/components/editor';

type EmailEditorProps = {
  editorVisible: boolean;
  editorContent: string;
  setEditorContent: (content: string) => void;
  editorError: boolean;
  methods: any; // React Hook Form methods
  editorRef: any;
  handleFileSelect: () => void;
  toggleSignature: () => void;
  signatureAdded: boolean;
  fileInputRef: any;
  handleFilesChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  validateEmailBody: (body: string) => boolean;
  direction?: string;
};

export function EmailEditor({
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
  validateEmailBody,
  direction = 'ltr',
}: EmailEditorProps) {
  const { t } = useTranslate('translation');

  if (!editorVisible) return null;

  return (
    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          '& .quill': { height: '100%', display: 'flex', flexDirection: 'column' },
          '& .ql-container': { flex: 1, overflow: 'hidden' },
        }}
      >
        <Editor
          ref={editorRef}
          isEmailEditor
          value={editorContent}
          onChange={(val: string) => {
            setEditorContent(val);
            methods.setValue('message', val);
            validateEmailBody(val);
          }}
          placeholder={t('WRITE_EMAIL')}
          sx={{
            ...(editorError && { border: (theme) => `1px solid ${theme.palette.error.main}` }),
          }}
          direction={direction}
        />
        <input
          type="file"
          multiple
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFilesChange}
        />
      </Box>
    </Box>
  );
}
