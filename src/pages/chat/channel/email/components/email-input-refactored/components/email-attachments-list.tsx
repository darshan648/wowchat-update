import { Box } from '@mui/material';

import { EmailAttachment } from '../../email-attachment'; // This imports the existing component

import type { Attachment } from '../hooks/use-email-attachments';

type EmailAttachmentsListProps = {
  attachments: Attachment[];
  onRemove: (index: number) => void;
};

export function EmailAttachmentsList({ attachments, onRemove }: EmailAttachmentsListProps) {
  if (attachments.length === 0) return null;

  return (
    <Box sx={{ px: 2, pb: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      {attachments.map((attachment, index) => (
        <EmailAttachment
          key={index}
          attachments={[attachment]}
          handleFileRemove={() => onRemove(index)}
        />
      ))}
    </Box>
  );
}
