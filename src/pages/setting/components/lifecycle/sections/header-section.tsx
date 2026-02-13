import React from 'react';

import { Box, Paper, Stack, Switch, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

interface HeaderSectionProps {
  showLifecycleStages: boolean;
  onToggle: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const HeaderSection: React.FC<HeaderSectionProps> = ({ showLifecycleStages, onToggle }) => {
  const { t } = useTranslate('translation');

  return (
    <Paper
      elevation={0}
      sx={{
        mb: 3,
        p: 3,
      }}
    >
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={3}>
        <Stack direction="row" alignItems="flex-start" spacing={2} flex={1}>
          <Box
            sx={{
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Iconify icon="mdi:sync-circle" width={24} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              {t('LIFECYCLE')}
            </Typography>
            <Typography variant="body2">
              {t('TRACK_AND_MANAGE_CONTACTS_THROUGH_EVERY_STAGE_OF_YOUR_SALES_PROCESS')}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="body2">{t('ENABLE')}</Typography>
            <Switch checked={showLifecycleStages} onChange={onToggle} color="primary" />
          </Stack>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default HeaderSection;
