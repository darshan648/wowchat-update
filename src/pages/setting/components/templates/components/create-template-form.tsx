import { type Control } from 'react-hook-form';

import { Box, Stack, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';
import { useSettingsContext } from 'src/components/settings';

interface CreateTeamFormProps {
  control: Control<any>;
}

export const CreateTemplateForm = ({ control }: CreateTeamFormProps) => {
  const { t } = useTranslate('translation');
  const settings = useSettingsContext();
  return (
    <Box sx={{ py: 5, gap: 4, width: 1, display: 'flex', flexDirection: 'column' }}>
      <Field.Text
        name="templateName"
        label={t('NAME')}
        placeholder={`${t('ENTER')} ${t('TEMPLATE_NAME')}`}
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <Stack spacing={1}>
        <Typography variant="subtitle2">{t('MESSAGE')}</Typography>
        <Field.Editor
          name="templateMsg"
          sx={{ maxHeight: 480 }}
          direction={settings.state.direction === 'ltr' ? 'left' : 'right'}
        />
      </Stack>
    </Box>
  );
};
