import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import { Avatar } from '@mui/material';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha, type Theme, type SxProps } from '@mui/material/styles';

import { useTranslate } from 'src/locales';
import { useGetUsageMutation } from 'src/pages/setting/components/billing/slice/billingApi';

import { Iconify } from 'src/components/iconify';

import TransactionListTable from './transaction-List-Table';

// ----------------------------------------------------------------------

export type UsageAnalyticsProps = {
  sx?: SxProps<Theme>;
  onUpgrade?: () => void;
  onBuyDID?: () => void;
  onBuyBundle?: () => void;
  changeTab?: (name: string) => void;
  isSuperAdmin?: boolean;
};

// ----------------------------------------------------------------------

export function UsageAnalytics({
  sx,
  onUpgrade,
  onBuyDID,
  onBuyBundle,
  changeTab,
  isSuperAdmin,
}: UsageAnalyticsProps) {
  const { t } = useTranslate('translation');
  const [usageData, setUsageData] = useState<any>(null);
  const [getUsage, { isLoading, error }] = useGetUsageMutation();

  const fetchUsageData = async () => {
    try {
      const response = await getUsage({}).unwrap();
      if (response.success && response.data) {
        setUsageData(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch usage data:', err);
    }
  };

  useEffect(() => {
    fetchUsageData();
  }, []);

  const formatBytes = (bytes?: number | null, decimals = 2): string => {
    if (bytes == null || isNaN(bytes) || bytes < 0) return '0 Bytes';
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));
    if (!isFinite(i) || i < 0) return '0 Bytes';

    const value = bytes / Math.pow(k, i);
    if (isNaN(value) || !isFinite(value)) return '0 Bytes';

    return `${parseFloat(value.toFixed(dm))} ${sizes[i] ?? 'Bytes'}`;
  };

  function formatNumber(value: number, decimals = 2) {
    if (typeof value !== 'number' || isNaN(value)) return 0; // fallback number
    return `${Number(value.toFixed(decimals))} ${t('MINUTES')}`;
  }

  const getUsagePercentage = (used: number, total: number) => {
    if (total === 0) return 0;
    return Math.min((used / total) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'error';
    if (percentage >= 75) return 'warning';
    if (percentage >= 50) return 'info';
    return 'success';
  };

  const getUsageStatus = (percentage: number) => {
    if (percentage >= 90) return 'Critical';
    if (percentage >= 75) return 'High';
    if (percentage >= 50) return 'Medium';
    return 'Low';
  };

  const renderUsageMetric = (
    title: string,
    icon: string,
    used: number,
    total: number,
    unit: string,
    value: string,
    formatValue?: (value: number) => string | number
  ) => {
    const percentage = getUsagePercentage(used, total);
    const color = getUsageColor(percentage);
    const status = getUsageStatus(percentage);
    const displayUsed = formatValue ? formatValue(used) : `${used} ${unit}`;
    const displayTotal = formatValue ? formatValue(total) : `${total} ${unit}`;
    const remaining = total - used;
    const displayRemaining = formatValue ? formatValue(remaining) : `${remaining} ${unit}`;

    return (
      <Card sx={{ p: 3, height: '100%', position: 'relative', overflow: 'visible' }}>
        {/* Status Badge */}
        {percentage >= 75 && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              right: 16,
              px: 1.5,
              py: 0.5,
              mt: 1,
              borderRadius: 1,
              bgcolor: `${color}.main`,
              color: `${color}.contrastText`,
              typography: 'caption',
              fontWeight: 'bold',
              zIndex: 1,
            }}
          >
            {status}
          </Box>
        )}

        <Stack spacing={3}>
          {/* Header */}
          <Stack direction="row" alignItems="center" spacing={2}>
            <Avatar
              sx={(theme) => ({
                bgcolor: theme.palette.success.main,
                color: theme.palette.common.white,
                width: 48,
                height: 48,
              })}
            >
              <Iconify icon={icon} width={28} />
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" color="text.primary" gutterBottom>
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {displayUsed} of {displayTotal} {t('USED')}
              </Typography>
            </Box>
          </Stack>

          {/* Progress Bar */}
          <Box>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                {t('USAGE_PROGRESS')}
              </Typography>
              <Typography variant="h6" color={`${color}.main`} fontWeight="bold">
                {percentage === 100 ? percentage : percentage.toFixed(1)}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={percentage}
              color={color}
              sx={{
                height: 12,
                borderRadius: 6,
                bgcolor: 'grey.200',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 6,
                },
              }}
            />
          </Box>

          {/* Detailed Stats */}
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Box
                sx={(theme) => ({
                  textAlign: 'center',
                  p: 2,
                  borderRadius: 2,
                  bgcolor:
                    theme.palette.mode === 'dark'
                      ? alpha(theme.palette.primary.dark, 0.15)
                      : alpha(theme.palette.primary.light, 0.08),
                })}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {t('USED')}
                </Typography>
                <Typography variant="h6" color="text.primary">
                  {displayUsed}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Box
                sx={(theme) => ({
                  textAlign: 'center',
                  p: 2,
                  borderRadius: 2,
                  bgcolor:
                    theme.palette.mode === 'dark'
                      ? alpha(theme.palette.primary.dark, 0.15)
                      : alpha(theme.palette.primary.light, 0.08),
                })}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {t('REMAINING')}
                </Typography>
                <Typography variant="h6" color="text.primary">
                  {displayRemaining}
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Action Button */}
          {isSuperAdmin && percentage >= 75 && (
            <Button
              variant="contained"
              color={color}
              fullWidth
              startIcon={<Iconify icon="solar:rocket-bold" />}
              onClick={() => {
                if (value === 'Storage') {
                  if (onUpgrade) onUpgrade();
                  if (changeTab) changeTab('addons');
                } else if (value === 'DID Numbers') {
                  if (onBuyDID) onBuyDID();
                  if (changeTab) changeTab('addons');
                } else if (value === 'Bundle') {
                  if (onBuyBundle) onBuyBundle();
                  if (changeTab) changeTab('addons');
                }
              }}
            >
              {value === 'Storage' ? t('UPGRADE_PLAN') : `${t('BUY_MORE')} ${title}`}
            </Button>
          )}
        </Stack>
      </Card>
    );
  };

  const renderSummaryCard = () => {
    if (!usageData) return null;

    const storagePercentage = getUsagePercentage(usageData.storage.used, usageData.storage.total);
    const didPercentage = getUsagePercentage(usageData.did.used, usageData.did.total);
    const bundlePercentage = getUsagePercentage(usageData.bundle.used, usageData.bundle.total);

    const criticalItems = [
      { name: 'Storage', percentage: storagePercentage },
      { name: 'DID Numbers', percentage: didPercentage },
      { name: 'Bundle', percentage: bundlePercentage },
    ].filter((item) => item.percentage >= 75);

    const overallUsage = (storagePercentage + didPercentage + bundlePercentage) / 3;
    const overallColor = getUsageColor(overallUsage);

    return (
      <Card sx={{ p: 3, height: '100%' }}>
        <Stack spacing={3}>
          <Typography variant="h6" color="text.primary">
            {t('USAGE_SUMMARY')}
          </Typography>

          {/* Overall Usage Circle */}
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
              <CircularProgress
                variant="determinate"
                value={overallUsage}
                size={140}
                thickness={8}
                color={overallColor}
                sx={{
                  '& .MuiCircularProgress-circle': {
                    strokeLinecap: 'round',
                  },
                }}
              />
              <Box
                sx={{
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  position: 'absolute',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                }}
              >
                <Typography variant="h3" color={`${overallColor}.main`} fontWeight="bold">
                  {overallUsage.toFixed(0)}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('OVERALL_USAGE')}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Critical Alerts */}
          {criticalItems.length > 0 && (
            <>
              <Divider />
              <Box>
                <Typography variant="subtitle2" color="error.main" gutterBottom>
                  ⚠️ {t('ATTENTION_REQUIRED')}
                </Typography>
                <Stack spacing={1}>
                  {criticalItems.map((item) => (
                    <Alert
                      key={item.name}
                      severity={item.percentage >= 90 ? 'error' : 'warning'}
                      variant="outlined"
                      sx={{ py: 0.5 }}
                    >
                      <Typography variant="body2">
                        {item.name}:{' '}
                        {item.percentage === 100 ? item.percentage : item.percentage.toFixed(1)}%{' '}
                        {t('USED')}
                      </Typography>
                    </Alert>
                  ))}
                </Stack>
              </Box>
            </>
          )}

          {/* Quick Stats */}
          <Box>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {t('RESOURCE_BREAKDOWN')}
            </Typography>
            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  {t('STORAGE')}
                </Typography>
                <Typography variant="body2" color="text.primary" fontWeight="medium">
                  {storagePercentage === 100 ? storagePercentage : storagePercentage.toFixed(1)}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  {t('DID_NUMBERS')}
                </Typography>
                <Typography variant="body2" color="text.primary" fontWeight="medium">
                  {didPercentage === 100 ? didPercentage : didPercentage.toFixed(1)}%
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  {t('BUNDLE')}
                </Typography>
                <Typography variant="body2" color="text.primary" fontWeight="medium">
                  {bundlePercentage === 100 ? bundlePercentage : bundlePercentage.toFixed(1)}%
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Stack>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '75vh',
          ...sx,
        }}
      >
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={48} />
          <Typography variant="body1" color="text.secondary">
            {t('LOADING_USAGE_DATA')}
          </Typography>
        </Stack>
      </Box>
    );
  }

  if (error) {
    return (
      <Card sx={{ p: 3, textAlign: 'center', ...sx }}>
        <Stack spacing={3} alignItems="center">
          <Iconify icon="solar:danger-triangle-bold" width={64} color="error.main" />
          <Box>
            <Typography variant="h6" color="error.main" gutterBottom>
              {t('FAILED_TO_LOAD_USAGE_DATA')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('TRY_REFRESH_OR_CONTACT_SUPPORT')}
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={fetchUsageData}
            startIcon={<Iconify icon="solar:refresh-bold" />}
          >
            {t('RETRY')}
          </Button>
        </Stack>
      </Card>
    );
  }

  if (!usageData) {
    return (
      <Card sx={{ p: 3, textAlign: 'center', ...sx }}>
        <Typography variant="body1" color="text.secondary">
          {t('NO_USAGE_DATA_AVAILABLE')}
        </Typography>
      </Card>
    );
  }

  return (
    <Box sx={sx}>
      <Stack spacing={4}>
        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="end">
          {/* <Box>
            <Typography variant="h4" color="text.primary" gutterBottom>
              Resource Usage Analytics
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Monitor your resource consumption and optimize your usage
            </Typography>
          </Box> */}
          <Button
            variant="outlined"
            onClick={fetchUsageData}
            startIcon={<Iconify icon="solar:refresh-bold" />}
            disabled={isLoading}
            sx={{ mt: 2, mx: 2 }}
          >
            {t('REFRESH')}
          </Button>
        </Stack>

        {/* Usage Metrics */}
        <Grid container spacing={3}>
          {/* Summary Card */}
          <Grid item xs={12} lg={4}>
            {renderSummaryCard()}
          </Grid>

          {/* Storage Usage */}
          <Grid item xs={12} lg={4}>
            {renderUsageMetric(
              t('STORAGE'),
              'solar:database-bold',
              usageData.storage.used,
              usageData.storage.total,
              t('BYTES'),
              'Storage',
              formatBytes
            )}
          </Grid>

          {/* DID Numbers */}
          <Grid item xs={12} lg={4}>
            {renderUsageMetric(
              t('DID_NUMBERS'),
              'solar:phone-bold',
              usageData.did.used,
              usageData.did.total,
              t('NUMBERS'),
              'DID Numbers'
            )}
          </Grid>

          {/* Bundle Usage */}
          <Grid item xs={12}>
            {renderUsageMetric(
              t('BUNDLE'),
              'solar:box-bold',
              usageData.bundle.used,
              usageData.bundle.total,
              t('MINUTES'),
              'Bundle',
              formatNumber
            )}
          </Grid>
        </Grid>
      </Stack>

      <TransactionListTable />
    </Box>
  );
}
