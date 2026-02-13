import { useMemo } from 'react';

import Grid from '@mui/material/Grid2';
import { Box, Typography } from '@mui/material';

import { localTimeZone } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import SectionError from '../common/section-error';
import { useAnalytics } from './hooks/use-analytics';
import { CallVolumeChart } from './components/call-volume-chart';
import { TicketDistributionChart } from './components/ticket-distribution-chart';

// ----------------------------------------------------------------------

type Props = {
  dateRange: { startDate: string; endDate: string } | null;
  timeRangeValue: any;
};

export default function AnalyticsSection({ dateRange, timeRangeValue }: Props) {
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

  const {
    callGraphDetail,
    ticketCount,
    isGettingCallGraphDetail,
    isGettingticketCallDetail,
    isTicketView,
    callGraphError,
    ticketDetailsError,
  } = useAnalytics({ dateRange: payloadRange, timeRangeValue });

  return (
    <Grid container spacing={4} sx={{ mb: 6 }}>
      {isTicketView && (
        <Grid size={{ xs: 12, md: 5, lg: 4 }}>
          <Box sx={{ height: '100%' }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
              <Iconify icon="solar:ticket-bold" width={20} sx={{ mr: 1 }} />
              {t('TICKETS')}
            </Typography>
            {ticketDetailsError ? (
              <SectionError sx={{ height: '100%', minHeight: '400px' }} />
            ) : (
              <TicketDistributionChart
                title={t('TICKET_DISTRIBUTION')}
                total={ticketCount?.total ?? ''}
                chart={ticketCount}
                isGettingticketCallDetail={isGettingticketCallDetail}
                sx={{ height: '100%', minHeight: '400px', py: 3 }}
              />
            )}
          </Box>
        </Grid>
      )}

      <Grid size={{ xs: 12, md: isTicketView ? 7 : 12, lg: isTicketView ? 8 : 12 }}>
        <Box sx={{ height: '100%' }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
            <Iconify icon="solar:chart-bold" width={20} sx={{ mr: 1 }} />
            {t('CALL_TRAFFIC_ANALYTICS')}
          </Typography>
          {callGraphError ? (
            <SectionError sx={{ height: '100%', minHeight: '400px' }} />
          ) : (
            <CallVolumeChart
              title={t('CALL_VOLUME_TREND')}
              chart={callGraphDetail}
              sx={{ height: '100%', minHeight: '400px', py: 3 }}
              callFilter={timeRangeValue}
              isGettingCallGraphDetail={isGettingCallGraphDetail}
            />
          )}
        </Box>
      </Grid>
    </Grid>
  );
}
