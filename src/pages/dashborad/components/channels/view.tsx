import { useMemo } from 'react';

import { Box, Skeleton, Typography } from '@mui/material';

import { localTimeZone } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import SectionError from '../common/section-error';
import { useChannelsSection } from './hooks/use-channels-section';
import { ChannelSummaryCard } from './components/channel-summary-card';

// ----------------------------------------------------------------------

type Props = {
  dateRange: { startDate: string; endDate: string } | null;
};

export default function ChannelsSection({ dateRange }: Props) {
  const { t } = useTranslate('translation');

  const payloadRange = useMemo(
    () =>
      dateRange
        ? {
            ...dateRange,
            timezone: localTimeZone === 'Asia/Calcutta' ? 'Asia/Kolkata' : localTimeZone,
          }
        : null,
    [dateRange]
  );

  const { channelCount, isGettingChannelCount, isError } = useChannelsSection({
    dateRange: payloadRange,
  });

  const renderLoadingSkeletons = (count: number) =>
    Array.from({ length: count }).map((_, index) => (
      <Skeleton
        key={index}
        variant="rectangular"
        height={120}
        sx={{
          borderRadius: 2,
          bgcolor: 'background.neutral',
        }}
      />
    ));

  if (isError) {
    return (
      <Box sx={{ mb: 6 }}>
        <Typography
          variant="h5"
          gutterBottom
          sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Iconify icon="solar:monitor-smartphone-bold" width={24} sx={{ mr: 1 }} />
          {t('CHANNEL_PERFORMANCE')}
        </Typography>
        <SectionError sx={{ my: 3 }} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography
        variant="h5"
        gutterBottom
        sx={{
          display: 'flex',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Iconify icon="solar:monitor-smartphone-bold" width={24} sx={{ mr: 1 }} />
        {t('CHANNEL_PERFORMANCE')}
      </Typography>

      <Box
        sx={{
          gap: 2,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(1, 1fr)',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
        }}
      >
        {isGettingChannelCount
          ? renderLoadingSkeletons(8)
          : channelCount.map((channel: any) => (
              <ChannelSummaryCard
                title={channel.channel_name}
                key={channel.channel_name}
                total={channel.count}
                color={channel.color}
                icon={channel.icon}
              />
            ))}
      </Box>
    </Box>
  );
}
