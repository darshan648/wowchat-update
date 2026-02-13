import React from 'react';

import {
  Dialog,
  Button,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  DialogContentText,
} from '@mui/material';

import { useTranslate } from 'src/locales';

interface DeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}

export const DeleteDialog: React.FC<DeleteDialogProps> = ({
  open,
  onClose,
  onConfirm,
  isDeleting,
}) => {
  const { t } = useTranslate('translation');

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
    >
      <DialogTitle id="delete-dialog-title">{t('DELETE_STAGE_TITLE')}</DialogTitle>
      <DialogContent>
        <DialogContentText id="delete-dialog-description">
          {t('DELETE_STAGE_CONFIRMATION')}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          {t('CANCEL')}
        </Button>

        <Button onClick={onConfirm} color="error" variant="contained" disabled={isDeleting}>
          {isDeleting ? <CircularProgress size={24} /> : t('DELETE')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface ToggleDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  pendingValue: boolean | null;
}

export const ToggleDialog: React.FC<ToggleDialogProps> = ({
  open,
  onClose,
  onConfirm,
  pendingValue,
}) => {
  const { t } = useTranslate('translation');
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="toggle-dialog-title"
      aria-describedby="toggle-dialog-description"
    >
      <DialogTitle id="toggle-dialog-title">
        {pendingValue ? t('ENABLE_LIFECYCLE_STAGES_TITLE') : t('DISABLE_LIFECYCLE_STAGES_TITLE')}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="toggle-dialog-description">
          {pendingValue
            ? t('ENABLE_LIFECYCLE_STAGES_CONFIRMATION')
            : t('DISABLE_LIFECYCLE_STAGES_CONFIRMATION')}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('CANCEL')}</Button>
        <Button onClick={onConfirm} variant="contained">
          {pendingValue ? t('ENABLE') : t('DISABLE')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
