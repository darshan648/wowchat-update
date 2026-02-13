import { Box, Card, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import QuickTips from './common/quick-tips';
import ChannelsSection from './channels/view';
import AnalyticsSection from './analytics/view';
import WelcomeBanner from './common/welcome-banner';
import CallMetricsSection from './call-metrics/view';
import ConversationsSection from './conversations/view';
import DashboardFilter from './common/dashboard-filter';
import { useDashboardView } from '../hooks/use-dashboard-view';

// ----------------------------------------------------------------------

export default function DashboardView() {
  const { t } = useTranslate('translation');

  const { timeRangeValue, dateRange, handleFilterChange } = useDashboardView();

  return (
    <Box sx={{ p: { xs: 1, sm: 3 } }}>
      <WelcomeBanner />

      <QuickTips />

      <Card
        sx={{
          p: { xs: 2, sm: 4 },
          borderRadius: 3,
          boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)',
        }}
      >
        {/* Header with Filter */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 4,
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
              {t('DASHBOARD')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('OVERVIEW_OF_YOUR_PERFORMANCE')} • {timeRangeValue.label}
            </Typography>
          </Box>

          <DashboardFilter timeRangeValue={timeRangeValue} onFilterChange={handleFilterChange} />
        </Box>

        {/* --- Sections Integration --- */}

        <CallMetricsSection dateRange={dateRange} />

        <AnalyticsSection dateRange={dateRange} timeRangeValue={timeRangeValue} />

        <ConversationsSection dateRange={dateRange} timeRangeValue={timeRangeValue} />

        <ChannelsSection dateRange={dateRange} />
      </Card>
    </Box>
  );
}
