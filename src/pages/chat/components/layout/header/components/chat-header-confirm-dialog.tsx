import { Button, Typography } from '@mui/material';

import { ConfirmDialog } from 'src/components/custom-dialog';

// ----------------------------------------------------------------------

type ChatHeaderConfirmDialogProps = {
  confirmDialog: any;
  handleConfirmDelete: () => void;
  handleDeleteConversation: (participants: any) => void;
  participants: any;
  t: (key: string, params?: any) => string;
};

export function ChatHeaderConfirmDialog({
  confirmDialog,
  handleConfirmDelete,
  handleDeleteConversation,
  participants,
  t,
}: ChatHeaderConfirmDialogProps) {
  return (
    <ConfirmDialog
      open={confirmDialog.value}
      onClose={() => {
        confirmDialog.onFalse();
      }}
      title={t('DELETE')}
      content={
        <>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {t('ARE_YOU_SURE_WANT_TO_DELETE_CONVERSATION')}
          </Typography>

          <Typography variant="body2" color="error">
            {t(
              'THIS_WILL_PERMANENTLY_DELETE_ALL_MESSAGES_AND_RELATED_DATA_UNDER_THIS_CONVERSATION'
            )}
          </Typography>
        </>
      }
      action={
        <Button
          variant="contained"
          color="error"
          onClick={() => {
            handleConfirmDelete();
            handleDeleteConversation(participants);
          }}
        >
          {t('DELETE')}
        </Button>
      }
    />
  );
}
