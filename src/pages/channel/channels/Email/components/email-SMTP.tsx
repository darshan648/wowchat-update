import {
  Box,
  Card,
  Alert,
  Switch,
  Typography,
  CardContent,
  Grid2 as Grid,
  FormControlLabel,
} from '@mui/material';

import { PasswordField } from 'src/pages/channel/shared';
import { ChannelStepLayout } from 'src/pages/channel/shared/channel-step-layout';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { useEmailSMTP } from '../hooks/useEmailSMTP';

export const EmailSMTP = () => {
  const { methods, onSubmit, watchSmtpEnabled, btnDisableHandler, t } = useEmailSMTP();

  const renderFields = () => (
    <Card
      variant="outlined"
      sx={{
        width: '100%',
        bgcolor: 'background.default',
        borderColor: 'divider',
        transition: 'all 0.2s ease-in-out',
        ...(watchSmtpEnabled && {
          borderColor: 'primary.main',
        }),
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {watchSmtpEnabled && (
            <>
              <Alert
                severity="info"
                sx={{
                  mb: 2,
                  '& .MuiAlert-message': {
                    width: '100%',
                  },
                }}
              >
                <Typography variant="body2">{t('SMTP_CONFIGURATION_HELP')}</Typography>
              </Alert>

              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Field.Text
                    name="smtpAddress"
                    label={t('SMTP_ADDRESS')}
                    InputLabelProps={{ shrink: true }}
                    placeholder={t('ENTER_SMTP_ADDRESS')}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Field.Number
                    name="smtpPort"
                    label={t('SMTP_PORT')}
                    type="number"
                    InputLabelProps={{ shrink: true }}
                    placeholder={t('ENTER_SMTP_PORT')}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Field.Text
                    name="smtpLogin"
                    label={t('SMTP_LOGIN')}
                    InputLabelProps={{ shrink: true }}
                    placeholder={t('ENTER_SMTP_LOGIN')}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <PasswordField name="smtpPassword" label={t('SMTP_PASSWORD') || t('PASSWORD')} />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Field.Text
                    name="smtpDomain"
                    label={t('SMTP_DOMAIN')}
                    InputLabelProps={{ shrink: true }}
                    placeholder={t('ENTER_SMTP_DOMAIN')}
                  />
                </Grid>
              </Grid>
            </>
          )}

          {!watchSmtpEnabled && (
            <Box
              sx={{
                textAlign: 'center',
                py: 6,
                color: 'text.secondary',
              }}
            >
              <Iconify icon="solar:letter-bold" width={48} sx={{ mb: 2, opacity: 0.5 }} />
              <Typography variant="body2">{t('SMTP_DISABLED_MESSAGE')}</Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  const enableProviderConfigTitle = t('ENABLE_PROVIDER_CONFIGURATION', { providerName: t('SMTP') });
  const sendProviderDetailsTitle = t('SEND_PROVIDER_DETAILS', { providerName: t('SMTP') });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <ChannelStepLayout title="" isNextDisabled={btnDisableHandler()}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: 'primary.main',
                    borderRadius: 1,
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Iconify icon="solar:letter-bold" width={24} />
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    {t('SMTP_EMAIL_CONFIGURATION')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                    {sendProviderDetailsTitle}
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        {...methods.register('smtpEnabled')}
                        color="primary"
                        checked={watchSmtpEnabled}
                        onChange={(e) => methods.setValue('smtpEnabled', e.target.checked)}
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                          {enableProviderConfigTitle}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                          {t('ENABLE_SMTP_DESCRIPTION')}
                        </Typography>
                      </Box>
                    }
                    sx={{
                      m: 0,
                      alignItems: 'flex-start',
                      '& .MuiFormControlLabel-label': {
                        flex: 1,
                      },
                    }}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>

          {renderFields()}
        </Box>
      </ChannelStepLayout>
    </Form>
  );
};
