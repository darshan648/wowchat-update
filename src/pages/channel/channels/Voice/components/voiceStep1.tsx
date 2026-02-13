import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Grid from '@mui/material/Grid2';
import { Box, Alert, Stack, Typography } from '@mui/material';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useChannelContext } from 'src/pages/channel/hooks';
import { ChannelStepLayout } from 'src/pages/channel/shared';

import { Form, Field } from 'src/components/hook-form';

export default function VoiceStep1() {
  const { handleChannelName, state: channelState, onChangeStep } = useChannelContext();

  const { t } = useTranslate('translation');

  type VoiceCallField = { channelName: string };

  const fldList = [{ name: 'channelName', required: true }];

  const CampaignSchema = validationSchema(fldList, t);

  const defaultValues: VoiceCallField = {
    channelName: channelState.channelName || '',
  };

  const methods = useForm<VoiceCallField>({
    mode: 'all',
    resolver: zodResolver(CampaignSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    watch,
    formState: { isValid },
  } = methods;

  const channelName = watch('channelName');

  const onSubmit = handleSubmit(async (data) => {
    handleChannelName(data.channelName);
    onChangeStep('next');
  });

  const isNextDisabled = !isValid || !channelName;

  return (
    <Stack spacing={4} sx={{ height: '100%' }}>
      <Form methods={methods} onSubmit={onSubmit}>
        <ChannelStepLayout title="" subtitle="" isNextDisabled={isNextDisabled}>
          {/* Help Text */}
          <Alert severity="info" sx={{ mb: 4 }}>
            <Typography variant="body2">{t('CHANNEL_NAME_HELP')}</Typography>
          </Alert>

          {/* Form Content */}

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8, lg: 6 }}>
              <Field.Text
                name="channelName"
                label={t('CHANNEL_NAME')}
                placeholder={t('ENTER_CHANNEL_NAME_PLACEHOLDER')}
                InputLabelProps={{ shrink: true }}
                autoFocus
              />

              {/* Character counter */}
              <Typography
                variant="caption"
                color={channelName.length > 100 ? 'error' : 'text.secondary'}
                sx={{ mt: 1, display: 'block' }}
              >
                {channelName.length}/100 {t('CHARACTERS')}
              </Typography>
            </Grid>
          </Grid>

          {/* Tips Section */}
          <Box sx={{ mt: 6, p: 3, bgcolor: 'grey.50', borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight="600" gutterBottom>
              {t('NAMING_TIPS')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • {t('TIP_DESCRIPTIVE')}
              <br />• {t('TIP_BRAND_CONSISTENT')}
              <br />• {t('TIP_EASY_TO_REMEMBER')}
            </Typography>
          </Box>
        </ChannelStepLayout>
      </Form>
    </Stack>
  );
}
