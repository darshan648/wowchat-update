import { Box, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { PasswordField } from 'src/pages/channel/shared';

import { Iconify } from 'src/components/iconify';
import { Field } from 'src/components/hook-form';

import { useStepStyles } from '../../hooks/use-step-styles';

import type { StepComponentProps } from '../../types';

/**
 * Step 1: Personal information fields
 */
export function PersonalInfoStep({ theme }: StepComponentProps) {
  const { t } = useTranslate('translation');

  const { fieldSx } = useStepStyles(theme);

  return (
    <>
      <Typography
        variant="h5"
        sx={{ mb: 2, color: 'primary.main', fontWeight: 600, textAlign: 'center' }}
      >
        {t('PERSONAL_INFORMATION')}
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
        <Field.Text
          name="firstName"
          label={t('FIRST_NAME')}
          sx={{ backgroundColor: 'transparent !important' }}
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              startAdornment: <Iconify icon="solar:user-bold" width={20} sx={{ mr: 1 }} />,
              sx: fieldSx,
            },
          }}
        />
        <Field.Text
          name="lastName"
          label={t('LAST_NAME')}
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              startAdornment: <Iconify icon="solar:user-bold" width={20} sx={{ mr: 1 }} />,
              sx: fieldSx,
            },
          }}
        />
      </Box>

      <Field.Text
        name="email"
        label={t('EMAIL')}
        placeholder="example@gmail.com"
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            startAdornment: <Iconify icon="solar:letter-bold" width={20} sx={{ mr: 1 }} />,
            sx: fieldSx,
          },
        }}
      />

      <Field.Phone
        name="phoneNumber"
        label={t('PHONE')}
        slotProps={{
          inputLabel: { shrink: true },
          input: { sx: fieldSx },
        }}
      />

      <PasswordField
        name="password"
        label={t('PASSWORD')}
        placeholder={t('6_CHAR')}
        onPaste={(event: any) => event.preventDefault()}
      />
    </>
  );
}
