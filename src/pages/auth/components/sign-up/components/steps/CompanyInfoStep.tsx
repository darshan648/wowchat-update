import { MenuItem, Typography } from '@mui/material';

import { _companySize, _businessIndustry } from 'src/utils/constants';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { Field } from 'src/components/hook-form';

import { useStepStyles } from '../../hooks/use-step-styles';

import type { StepComponentProps } from '../../types';

/**
 * Step 2: Company information fields
 */
export function CompanyInfoStep({ theme }: StepComponentProps) {
  const { t } = useTranslate('translation');

  const { fieldSx, selectSx } = useStepStyles(theme);

  return (
    <>
      <Typography
        variant="h5"
        sx={{ mb: 2, color: 'primary.main', fontWeight: 600, textAlign: 'center' }}
      >
        {t('COMPANY_INFORMATION')}
      </Typography>

      <Field.Text
        name="organizationName"
        label={t('ORG_NAME')}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            startAdornment: <Iconify icon="icons8:organization" width={20} sx={{ mr: 1 }} />,
            sx: fieldSx,
          },
        }}
      />

      <Field.Text
        name="CRNumber"
        label={t('CR_NUMBER')}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            startAdornment: <Iconify icon="bx:badge" width={20} sx={{ mr: 1 }} />,
            sx: fieldSx,
          },
        }}
      />

      <Field.Text
        name="website"
        label={t('WEBSITE')}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            startAdornment: (
              <Iconify icon="streamline-plump:browser-website-1-remix" width={20} sx={{ mr: 1 }} />
            ),
            sx: fieldSx,
          },
        }}
      />

      <Field.Select
        name="businessIndustry"
        label={t('BUSINESS_INDUSTRY')}
        sx={selectSx}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            startAdornment: <Iconify icon="mdi:domain" width={20} sx={{ mr: 1 }} />,
          },
        }}
      >
        {_businessIndustry.map((option: any) => (
          <MenuItem key={option.value} value={option.value}>
            {t(option.label)}
          </MenuItem>
        ))}
      </Field.Select>

      <Field.Select
        name="companySize"
        label={t('COMPANY_SIZE')}
        sx={selectSx}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            startAdornment: (
              <Iconify icon="mdi:badge-account-horizontal" width={20} style={{ marginRight: 8 }} />
            ),
          },
        }}
      >
        {_companySize.map((option: any) => (
          <MenuItem key={option.value} value={option.value}>
            {t(option.label)}
          </MenuItem>
        ))}
      </Field.Select>
    </>
  );
}
