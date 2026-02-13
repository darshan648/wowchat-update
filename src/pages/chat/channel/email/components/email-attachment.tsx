import { useState } from 'react';

import { Box, Stack, Collapse, ButtonBase, Typography, CircularProgress } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { FileThumbnail } from 'src/components/file-thumbnail'; // Assumed import

interface EmailAttachmentProps {
  attachments?: any[];
  isSendMessageLoading?: boolean;
  loading?: boolean;
  handleFileRemove?: (index: number) => void;
  fileUrl?: boolean;
  handleFileDownload?: (fileUrl: string) => void;
}

export const EmailAttachment: React.FC<EmailAttachmentProps> = ({
  attachments = [],
  isSendMessageLoading = false,
  loading = false,
  handleFileRemove = () => {},
  handleFileDownload = () => {},
  fileUrl = true,
}) => {
  const { t } = useTranslate('translation');

  const [showAttachments, setShowAttachments] = useState<boolean>(true);

  return (
    <Stack spacing={1} sx={{ p: 1, borderRadius: 1, bgcolor: 'background.neutral' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <ButtonBase
          onClick={() => setShowAttachments((prev) => !prev)}
          sx={{ borderRadius: 0.5, typography: 'caption', color: 'text.secondary' }}
        >
          <Iconify icon="eva:attach-2-fill" sx={{ mr: 0.5 }} />
          {attachments?.length} {t('ATTACHMENTS')}
          <Iconify
            icon={showAttachments ? 'eva:arrow-ios-upward-fill' : 'eva:arrow-ios-downward-fill'}
            width={16}
            sx={{ ml: 0.5 }}
          />
        </ButtonBase>
      </Box>

      <Collapse in={showAttachments} unmountOnExit timeout="auto">
        <Box sx={{ gap: 0.75, display: 'flex', flexWrap: 'wrap' }}>
          {attachments?.map((file, index) => (
            <FileThumbnail
              key={index}
              tooltip
              file={fileUrl ? file.file : null}
              filename={!fileUrl ? file.fileUrl : null}
              imageView
              slotProps={{ icon: { sx: { width: 24, height: 24 } } }}
              sx={{ width: 48, height: 48, bgcolor: 'background.paper' }}
              onRemove={fileUrl ? () => handleFileRemove(index) : undefined}
              onDownload={!fileUrl ? () => handleFileDownload(file.fileUrl) : undefined}
            />
          ))}

          {(isSendMessageLoading || loading) && (
            <Box
              sx={{
                width: 48,
                height: 48,
                bgcolor: 'background.paper',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                borderRadius: 1,
              }}
            >
              <CircularProgress size={16} />
              <Typography
                sx={{
                  mt: 0.5,
                  color: 'text.secondary',
                  typography: 'caption',
                  fontSize: 9,
                }}
              >
                uploading
              </Typography>
            </Box>
          )}
        </Box>
      </Collapse>
    </Stack>
  );
};
