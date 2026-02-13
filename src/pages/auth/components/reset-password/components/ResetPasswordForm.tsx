import { Box, Button } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

interface ResetPasswordFormProps {
  isLoading: boolean;
}

/**
 * Pure presentational component for reset password form fields
 * Displays email input and submit button
 */
export function ResetPasswordForm({ isLoading }: ResetPasswordFormProps) {
  const { t } = useTranslate('translation');

  return (
    <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
      <Field.Text
        name="email"
        label={t('EMAIL_ADDRESS')}
        placeholder="example@gmail.com"
        autoFocus
        slotProps={{ inputLabel: { shrink: true } }}
        disabled={isLoading}
      />

      <Button fullWidth size="large" type="submit" variant="contained" disabled={isLoading}>
        {t('SEND_REQUEST')}
      </Button>
    </Box>
  );
}
