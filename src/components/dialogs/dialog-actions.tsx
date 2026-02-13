import type { ReactNode } from 'react';

import { Box, Button } from '@mui/material';
import LoadingButton from '@mui/lab/LoadingButton';

import { useTranslate } from 'src/locales';

/**
 * Dialog Actions Component
 *
 * Standardized action buttons for all dialogs/forms
 * Provides consistent Cancel and Submit buttons with loading states
 */

interface DialogActionsProps {
  onCancel: () => void;
  onSubmit?: () => void;
  submitText?: string;
  cancelText?: string;
  isSubmitting?: boolean;
  isEdit?: boolean;
  submitFormId?: string;
  disabled?: boolean;
  customActions?: ReactNode;
}

export function DialogActions({
  onCancel,
  onSubmit,
  submitText,
  cancelText,
  isSubmitting = false,
  isEdit = false,
  submitFormId,
  disabled = false,
  customActions,
}: DialogActionsProps) {
  const { t } = useTranslate('translation');

  // Auto-determine submit text based on edit mode
  const defaultSubmitText = isEdit ? t('SAVE') : t('CREATE');
  const finalSubmitText = submitText || defaultSubmitText;
  const finalCancelText = cancelText || t('CANCEL');

  return (
    <Box sx={{ display: 'flex', justifyContent: 'end', gap: 2, my: 2 }}>
      {customActions}

      <Button variant="outlined" color="inherit" onClick={onCancel} disabled={isSubmitting}>
        {finalCancelText}
      </Button>

      <LoadingButton
        type="submit"
        variant="contained"
        onClick={onSubmit}
        loading={isSubmitting}
        disabled={disabled}
        form={submitFormId}
        sx={{ ml: 2 }}
      >
        {finalSubmitText}
      </LoadingButton>
    </Box>
  );
}
