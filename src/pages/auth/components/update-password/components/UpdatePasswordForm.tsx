import type { UseFormReturn } from 'react-hook-form';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import { PasswordField } from 'src/pages/channel/shared';

import { Form, Field } from 'src/components/hook-form';

import type { UpdatePasswordFormData } from '../types';

// ----------------------------------------------------------------------

type UpdatePasswordFormProps = {
  t: (key: string) => string;
  isLoading: boolean;
  methods: UseFormReturn<UpdatePasswordFormData>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  showPassword: { value: boolean; onToggle: () => void };
  confirmPasswordVal: { value: boolean; onToggle: () => void };
};

export function UpdatePasswordForm({
  t,
  methods,
  onSubmit,
  isLoading,
  showPassword,
  confirmPasswordVal,
}: UpdatePasswordFormProps) {
  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
        <Field.Text
          name="email"
          label={t('EMAIL')}
          placeholder="example@gmail.com"
          slotProps={{ inputLabel: { shrink: true } }}
          disabled
        />

        <Field.Code name="code" />

        {/* Password */}
        <PasswordField
          name="password"
          label={t('PASSWORD')}
          placeholder={t('6_CHAR')}
          fullWidth
          margin="normal"
        />

        {/* Confirm Password */}
        <PasswordField
          name="confirmPassword"
          label={t('CONFIRM_PWD')}
          fullWidth
          margin="normal"
        />

        <Button fullWidth size="large" type="submit" variant="contained" disabled={isLoading}>
          {t('UPDATE_PWD')}
        </Button>
      </Box>
    </Form>
  );
}
