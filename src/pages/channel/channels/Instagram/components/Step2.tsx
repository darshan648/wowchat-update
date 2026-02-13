import Box from '@mui/material/Box';
import { Typography } from '@mui/material';

import { ConnectionButton, ChannelStepLayout } from 'src/pages/channel/shared';

import { Form, Field } from 'src/components/hook-form';

import { useInstagramStep2 } from '../hooks/useInstagramStep2';

export function InstagramStep2() {
  const {
    t,
    methods,
    isNextDisabled,
    isConnectDisabled,
    isInstagramConnectSuccess,
    connect,
    onSubmit,
  } = useInstagramStep2();

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <ChannelStepLayout
        title={t('CONNECT_INSTAGRAM')}
        subtitle={t('SETUP_INSTAGRAM_CHANNEL_DESCRIPTION')}
        isNextDisabled={isNextDisabled}
      >
        <Box sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Channel Name */}
          <Field.Text
            name="channelName"
            label={t('CHANNEL_NAME')}
            placeholder={t('ENTER_CHANNEL_NAME_PLACEHOLDER')}
            fullWidth
            InputLabelProps={{ shrink: true }}
            slotProps={{
              input: {
                sx: {
                  borderRadius: 1,
                  '&:focus-within': {
                    borderColor: 'primary.main',
                    boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                  },
                },
              },
            }}
          />

          {/* Instagram Connect */}
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>
              {t('CONNECT_INSTAGRAM_ACCOUNT')}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 3, display: 'block' }}>
              {t('CONNECT_INSTAGRAM_DESCRIPTION')}
            </Typography>

            <ConnectionButton
              label={`${t('SIGN_IN_WITH')} ${t('INSTAGRAM')}`}
              icon="mdi:instagram"
              onClick={connect}
              disabled={isConnectDisabled}
              isConnected={isInstagramConnectSuccess}
              successMessage={t('ACCOUNT_VERIFIED')}
            />
          </Box>
        </Box>
      </ChannelStepLayout>
    </Form>
  );
}
