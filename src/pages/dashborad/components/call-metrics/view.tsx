import { useMemo } from 'react';

import Grid from '@mui/material/Grid2';
import { Box, Chip, Skeleton, Typography } from '@mui/material';

import { localTimeZone } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import SectionError from '../common/section-error';
import { useCallMetrics } from './hooks/use-call-metrics';
import { CallSummaryCard } from './components/call-summary-card';

// ----------------------------------------------------------------------

type Props = {
  dateRange: { startDate: string; endDate: string } | null;
};

export default function CallMetricsSection({ dateRange }: Props) {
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

  const { callDetails, isLoading, isError } = useCallMetrics({ dateRange: payloadRange });

  const renderLoadingSkeletons = (count: number, height = 120) =>
    Array.from({ length: count }).map((_, index) => (
      <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
        <Skeleton
          variant="rectangular"
          height={height}
          sx={{
            borderRadius: 2,
            bgcolor: 'background.neutral',
          }}
        />
      </Grid>
    ));

  if (isError) {
    return (
      <Box sx={{ mb: 6 }}>
        <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Iconify icon="solar:phone-calling-bold" width={24} sx={{ mr: 1 }} />
          {t('CALL_METRICS')}
        </Typography>
        <SectionError sx={{ my: 3 }} />
      </Box>
    );
  }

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
        <Iconify icon="solar:phone-calling-bold" width={24} sx={{ mr: 1 }} />
        {t('CALL_METRICS')}
        <Chip label={t('REAL_TIME')} size="small" color="success" sx={{ ml: 1 }} />
      </Typography>

      <Grid container spacing={3}>
        {isLoading
          ? renderLoadingSkeletons(4)
          : callDetails.map((call) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={call.type}>
                <CallSummaryCard
                  title={call.title}
                  totalcall={String(call.total)}
                  type={call.type}
                  calltime={call.calltime}
                  color={call.color}
                  isShowCalltime={call.isShowCalltime}
                />
              </Grid>
            ))}
      </Grid>
    </Box>
  );
}
