import type { ReactNode } from 'react';
import type { SxProps } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import type { UseFormReturn } from 'react-hook-form';

import { Box, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { AuthLoader } from 'src/pages/auth/shared';

import { Form } from 'src/components/hook-form';
import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import { DialogActions } from '../dialogs/dialog-actions';

/**
 * Common Form Drawer Wrapper
 *
 * Standardized RightDrawer wrapper for all forms
 * Handles layout, loading states, and action buttons
 */

interface FormDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  methods: UseFormReturn<any>;
  onSubmit: (data: any) => void | Promise<void>;
  children: ReactNode;
  isLoading?: boolean;
  isSubmitting?: boolean;
  isEdit?: boolean;
  submitText?: string;
  cancelText?: string;
  formId?: string;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  customActions?: ReactNode;
  footer?: ReactNode;
  headerSx?: SxProps<Theme>;
}

export function FormDrawer({
  open,
  onClose,
  title,
  subtitle,
  methods,
  onSubmit,
  children,
  isLoading = false,
  isSubmitting = false,
  isEdit = false,
  submitText,
  cancelText,
  formId = 'form-drawer-form',
  maxWidth = 'sm',
  customActions,
  footer,
  headerSx,
}: FormDrawerProps) {
  const { t } = useTranslate('translation');

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
      methods.reset();
    }
  };

  return (
    <RightDrawer
      open={open}
      onClose={handleClose}
      title={title}
      ariaLabelledby="form-drawer-title"
      HeaderSx={headerSx}
    >
      {isLoading && <AuthLoader isRadius={false} />}

      <Box>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {subtitle}
          </Typography>
        )}

        <Form id={formId} methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
          {children}

          <DialogActions
            onCancel={handleClose}
            isSubmitting={isSubmitting}
            isEdit={isEdit}
            submitText={submitText}
            cancelText={cancelText}
            submitFormId={formId}
            customActions={customActions}
          />
        </Form>

        {footer}
      </Box>
    </RightDrawer>
  );
}
