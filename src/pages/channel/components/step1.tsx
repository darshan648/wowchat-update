import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid2';
import { Card, Stack, alpha, useTheme, MenuItem, TextField, Typography } from '@mui/material';

import { channelStep1Data } from 'src/utils/constants';

import { useTranslate } from 'src/locales';

import { Image } from 'src/components/image';
import { Iconify } from 'src/components/iconify';

import { useChannelContext } from '../hooks';
import { TruncatedText } from '../shared/truncated-text';
import { ChannelStepLayout } from '../shared/channel-step-layout';

// ----------------------------------------------------------------------

const FILTER_OPTIONS = ['ALL', 'SOCIAL', 'MESSAGING', 'VOICE'] as const;

// ----------------------------------------------------------------------

export function Step1() {
  const { t } = useTranslate('translation');
  const theme = useTheme();
  const { state: channelState, onSelectChannel, onChangeStep } = useChannelContext();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<(typeof FILTER_OPTIONS)[number]>('ALL');

  const channels = useMemo(() => channelStep1Data(t), [t]);

  const filteredChannels = useMemo(
    () =>
      channels.filter((item) => {
        const matchSearch = item.channel_name.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filterType === 'ALL' || item.category?.toUpperCase() === filterType;
        return matchSearch && matchFilter;
      }),
    [search, filterType, channels]
  );

  const isSelected = useCallback(
    (value: string) => channelState.channelType === value,
    [channelState.channelType]
  );

  const handleDoubleClick = useCallback(
    (value: string) => {
      onSelectChannel(value);
      onChangeStep('next');
    },
    [onSelectChannel, onChangeStep]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');

    if (window.opener) {
      window.opener.postMessage(
        code
          ? { type: 'instagram_auth_success', code }
          : { type: 'instagram_auth_error', error: 'No code returned' },
        window.location.origin
      );
      window.close();
    }
  }, []);

  return (
    <ChannelStepLayout
      title={t('SELECT_CHANNEL')}
      subtitle={t('CHOOSE_CHANNEL_DESCRIPTION')}
      isNextDisabled={!channelState.channelType}
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <TextField
          placeholder={t('SEARCH_CHANNEL')}
          fullWidth
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: <Iconify icon="eva:search-outline" sx={{ mr: 1 }} />,
          }}
        />

        <TextField
          select
          label={t('FILTER')}
          sx={{ width: 200 }}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as (typeof FILTER_OPTIONS)[number])}
        >
          {FILTER_OPTIONS.map((option) => (
            <MenuItem key={option} value={option}>
              {t(option)}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Grid container spacing={3} justifyContent="center">
        {filteredChannels.map((data) => {
          const selected = isSelected(data.value);
          return (
            <Grid key={data.value} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{
                  p: 4,
                  height: '100%',
                  minHeight: 280,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 3,
                  cursor: 'pointer',
                  border: selected ? `2px solid ${theme.palette.primary.main}` : '1px solid',
                  borderColor: selected ? 'primary.main' : 'divider',
                  bgcolor: selected ? alpha(theme.palette.primary.main, 0.04) : 'background.paper',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                    borderColor: selected ? 'primary.main' : 'primary.light',
                  },
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onClick={() => onSelectChannel(data.value)}
                onDoubleClick={() => handleDoubleClick(data.value)}
              >
                {selected && (
                  <Iconify
                    icon="material-symbols:check-circle"
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      fontSize: 28,
                      color: 'primary.main',
                    }}
                  />
                )}

                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                    p: 2,
                  }}
                >
                  <Image
                    src={data.icon}
                    alt={data.channel_name}
                    sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                  {data.channel_name}
                </Typography>

                <TruncatedText text={data.description} />
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </ChannelStepLayout>
  );
}
