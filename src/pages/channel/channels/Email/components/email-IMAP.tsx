import React from 'react';

import {
  Box,
  Card,
  Alert,
  Switch,
  Collapse,
  Typography,
  CardContent,
  Grid2 as Grid,
  FormHelperText,
  FormControlLabel,
} from '@mui/material';

import { PasswordField } from 'src/pages/channel/shared';
import { ChannelStepLayout } from 'src/pages/channel/shared/channel-step-layout';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { useEmailIMAP } from '../hooks/useEmailIMAP';

export const EmailIMAP = () => {
  const { methods, onSubmit, watchImapEnabled, btnDisableHandler, t } = useEmailIMAP();

  const enableProviderConfigTitle = t('ENABLE_PROVIDER_CONFIGURATION', { providerName: t('IMAP') });
  const sendProviderDetailsTitle = t('SEND_PROVIDER_DETAILS', { providerName: t('IMAP') });

  const renderConnectionSettings = () => (
    <Collapse in={watchImapEnabled} timeout="auto" unmountOnExit>
      <Card
        variant="outlined"
        sx={{
          mt: 3,
          borderColor: 'divider',
          backgroundColor: 'background.paper',
        }}
      >
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Iconify icon="mdi:server" width={24} />
            {t('CONNECTION_SETTINGS')}
          </Typography>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Field.Text
                name="imapAddress"
                label={t('IMAP_ADDRESS')}
                InputLabelProps={{ shrink: true }}
                placeholder={t('ENTER_IMAP_ADDRESS')}
              />
              <FormHelperText>{t('IMAP_ADDRESS_HELPER')}</FormHelperText>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Field.Number
                name="imapPort"
                label={t('IMAP_PORT')}
                type="number"
                InputLabelProps={{ shrink: true }}
                placeholder={t('ENTER_IMAP_PORT')}
              />
              <FormHelperText>{t('IMAP_PORT_HELPER')}</FormHelperText>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Field.Text
                name="imapLogin"
                label={t('IMAP_LOGIN')}
                InputLabelProps={{ shrink: true }}
                placeholder={t('ENTER_IMAP_LOGIN')}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <PasswordField name="imapPassword" label={t('PASSWORD')} />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    {...methods.register('imapEnableSsl')}
                    color="primary"
                    checked={methods.watch('imapEnableSsl')}
                    onChange={(e) => methods.setValue('imapEnableSsl', e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1" fontWeight="medium">
                      {t('ENABLE_SSL_TLS')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t('SSL_TLS_HELPER')}
                    </Typography>
                  </Box>
                }
                sx={{ alignItems: 'flex-start', mt: 1 }}
              />
            </Grid>
          </Grid>

          {watchImapEnabled && (
            <Alert severity="info" sx={{ mt: 3 }} icon={<Iconify icon="mdi:information" />}>
              <Typography variant="body2">{t('IMAP_CONFIGURATION_HELPER')}</Typography>
            </Alert>
          )}
        </CardContent>
      </Card>
    </Collapse>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <ChannelStepLayout title="" isNextDisabled={btnDisableHandler()}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Card sx={{ backgroundColor: 'background.paper' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 48,
                    height: 48,
                    borderRadius: 1,
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                  }}
                >
                  <Iconify icon="mdi:email-receive" width={24} />
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    {t('IMAP_CONFIGURATION')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {sendProviderDetailsTitle}
                  </Typography>

                  <FormControlLabel
                    control={
                      <Switch
                        {...methods.register('imapEnabled')}
                        color="primary"
                        checked={watchImapEnabled}
                        onChange={(e) => methods.setValue('imapEnabled', e.target.checked)}
                        size="medium"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="subtitle1" fontWeight="600">
                          {enableProviderConfigTitle}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {t('ENABLE_IMAP_DESCRIPTION')}
                        </Typography>
                      </Box>
                    }
                    sx={{ alignItems: 'flex-start', m: 0 }}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>

          {renderConnectionSettings()}
        </Box>
      </ChannelStepLayout>
    </Form>
  );
};
