import Grid from '@mui/material/Grid2';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';

import { ConnectionButton, ChannelStepLayout } from 'src/pages/channel/shared';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { useEmailStep3 } from '../hooks/useEmailStep3';

export function EmailStep3() {
  const {
    methods,
    onSubmit,
    signInBtnHandler,
    isNextDisabled,
    getProviderDisplayName,
    emailProviderType,
    isGoogleAccVerified,
    isMSAccVerified,
    watchedChannelName,
    isSubmitting,
    t,
  } = useEmailStep3();

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <ChannelStepLayout
        title={t('EMAIL_CHANNEL_SETUP')}
        subtitle={t('CONFIGURE_YOUR_EMAIL_CHANNEL_SETTINGS')}
        isNextDisabled={isNextDisabled()}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Field.Text
              name="channelName"
              label={t('CHANNEL_NAME')}
              InputLabelProps={{ shrink: true }}
              placeholder={t('ENTER_CHANNEL_NAME_PLACEHOLDER')}
              fullWidth
            />
          </Grid>

          {emailProviderType === 'other_provider' ? (
            <Grid size={{ xs: 12, md: 6 }}>
              <Field.Text
                name="email"
                label={t('EMAIL_ADDRESS')}
                type="email"
                InputLabelProps={{ shrink: true }}
                placeholder={t('ENTER_EMAIL_ADDRESS')}
                fullWidth
              />
            </Grid>
          ) : (
            <Grid size={{ xs: 12 }}>
              <Stack spacing={2}>
                <ConnectionButton
                  label={`${t('SIGN_IN_WITH')} ${getProviderDisplayName()}`}
                  icon={
                    emailProviderType === 'google'
                      ? 'flat-color-icons:google'
                      : 'logos:microsoft-icon'
                  }
                  onClick={signInBtnHandler}
                  disabled={!watchedChannelName || isSubmitting}
                  isConnected={isGoogleAccVerified || isMSAccVerified}
                  successMessage={t('ACCOUNT_VERIFIED')}
                />

                {!watchedChannelName && !(isGoogleAccVerified || isMSAccVerified) && (
                  <Typography variant="caption" color="text.secondary">
                    {t('ENTER_CHANNEL_NAME_TO_ENABLE_SIGN_IN')}
                  </Typography>
                )}
              </Stack>
            </Grid>
          )}
        </Grid>

        {/* Help Text */}
        {emailProviderType !== 'other_provider' && (
          <Alert severity="info" sx={{ mt: 3 }} icon={<Iconify icon="eva:info-fill" />}>
            <Typography variant="body2">
              {t('SIGN_IN_TO_VERIFY_YOUR_ACCOUNT_AND_ENABLE_EMAIL_SENDING')}
            </Typography>
          </Alert>
        )}
      </ChannelStepLayout>
    </Form>
  );
}
