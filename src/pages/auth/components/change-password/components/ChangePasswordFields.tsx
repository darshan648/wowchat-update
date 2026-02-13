import { Box, Button } from '@mui/material';

import { useTranslate } from 'src/locales';
import { PasswordField } from 'src/pages/channel/shared';

/**
 * Pure presentational component for change password form fields
 * Displays new password and confirm password inputs with visibility toggles
 */
export function ChangePasswordFields() {
  const { t } = useTranslate('translation');

  return (
    <>
      {/* New Password */}
      <PasswordField name="newPassword" label={t('NEW_PASSWORD')} fullWidth margin="normal" />

      {/* Confirm Password */}
      <PasswordField
        name="confirmPassword"
        label={t('CONFIRM_PASSWORD')}
        fullWidth
        margin="normal"
      />

      <Box sx={{ display: 'flex', justifyContent: 'end', my: 2 }}>
        <Button type="submit" variant="contained" sx={{ ml: 2 }}>
          {t('SAVE')}
        </Button>
      </Box>
    </>
  );
}
