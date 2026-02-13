import type { Control, FieldErrors } from 'react-hook-form';

import { Controller } from 'react-hook-form';
import { varAlpha } from 'minimal-shared/utils';

import { Box, useTheme, InputBase, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { FieldRow } from './field-row';

import type { EmailFormValues } from '../types';

type EmailRecipientFieldsProps = {
  control: Control<EmailFormValues>;
  errors: FieldErrors<EmailFormValues>;
  recipients: any;
  showCc: boolean;
  onToggleCc: () => void;
  isReply: boolean;
  fixedText: string;
};

export function EmailRecipientFields({
  control,
  errors,
  recipients,
  showCc,
  onToggleCc,
  isReply,
  fixedText,
}: EmailRecipientFieldsProps) {
  const theme = useTheme();
  const { t } = useTranslate('translation');

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const validateMultipleEmails = (value: string | undefined) => {
    if (!value) return true;
    const emails = value
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);
    const invalidEmails = emails.filter((email) => !isValidEmail(email));
    return invalidEmails.length === 0 || 'Invalid email';
  };

  return (
    <>
      {/* FROM */}
      <FieldRow
        label={t('FROM')}
        value={
          <Typography sx={{ fontSize: 13, color: 'text.primary' }} noWrap>
            {recipients?.channel?.EmailConfig?.[0]?.email || recipients?.channel?.channelName}
          </Typography>
        }
      />

      {/* TO */}
      <FieldRow
        label={t('TO')}
        value={
          <Typography sx={{ fontSize: 13, color: 'text.primary' }} noWrap>
            {fixedText}
          </Typography>
        }
        right={
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
              color: 'text.primary',
              userSelect: 'none',
            }}
            onClick={onToggleCc}
          >
            {showCc ? t('HIDE_CC') : t('CC')}
          </Box>
        }
      />

      {/* CC */}
      {showCc && (
        <Box sx={{ px: 2, pt: 1 }}>
          <Controller
            name="cc"
            control={control}
            rules={{
              validate: (value) => validateMultipleEmails(value),
            }}
            render={({ field }) => (
              <>
                <InputBase
                  {...field}
                  placeholder={t('CC')}
                  error={!!errors.cc}
                  fullWidth
                  sx={{
                    px: 1.25,
                    py: 1,
                    fontSize: 13,
                    borderRadius: 1.5,
                    border: `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.14)}`,
                    bgcolor: 'background.paper',
                  }}
                />
                {errors.cc && (
                  <Typography variant="caption" color="error" sx={{ pl: 0.5, fontSize: 11 }}>
                    {errors.cc.message}
                  </Typography>
                )}
              </>
            )}
          />
        </Box>
      )}

      {/* SUBJECT */}
      <Box sx={{ px: 2, pt: 1 }}>
        <Controller
          name="subject"
          control={control}
          render={({ field }) => (
            <InputBase
              {...field}
              disabled={isReply}
              placeholder={t('EMAIL_TITLE')}
              fullWidth
              sx={{
                px: 1.25,
                py: 1,
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 1.5,
                border: `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.14)}`,
                bgcolor: 'background.paper',
                ...(isReply && {
                  bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
                  color: 'text.disabled',
                }),
              }}
            />
          )}
        />
      </Box>
    </>
  );
}
