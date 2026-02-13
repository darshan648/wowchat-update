import React from 'react';

import { DialogTitle, DialogContent } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form';
import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import { useChangePassword } from './hooks/use-change-password';
import { ChangePasswordFields } from './components/ChangePasswordFields';

import type { ChangePasswordFormProps } from './types';

/**
 * Change password form component with drawer UI
 * Orchestrates form lifecycle and drawer behavior
 */
const ChangePasswordForm: React.FC<ChangePasswordFormProps> = ({ open, onCloseHandler }) => {
  const { t } = useTranslate('translation');

  const { methods, onSubmit, reset } = useChangePassword({
    onSuccess: () => {
      onCloseHandler();
    },
  });

  const handleClose = () => {
    onCloseHandler();
    reset();
  };

  return (
    <RightDrawer open={open} onClose={handleClose}>
      <DialogTitle>{t('CHANGE_PASSWORD')}</DialogTitle>

      <DialogContent>
        <Form methods={methods} onSubmit={onSubmit}>
          <ChangePasswordFields />
        </Form>
      </DialogContent>
    </RightDrawer>
  );
};

export default ChangePasswordForm;
