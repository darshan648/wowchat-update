import type { Theme, SxProps } from '@mui/material/styles';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';

import { useGetUsageMutation } from 'src/pages/setting/components/billing/slice/billingApi';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export type UsageData = {
  storage: {
    used: number;
    total: number;
  };
  did: {
    total: number;
    used: number;
  };
  bundle: {
    total: number;
    used: number;
  };
};

export type UsageDashboardProps = {
  sx?: SxProps<Theme>;
  onRefresh?: () => void;
};

// ----------------------------------------------------------------------

export function UsageDashboard({ sx, onRefresh }: UsageDashboardProps) {
  const [usageData, setUsageData] = useState<UsageData | null>(null);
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

  const handleRefresh = () => {
    fetchUsageData();
    if (onRefresh) {
      onRefresh();
    }
  };

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / k ** i).toFixed(dm))} ${sizes[i]}`;
  };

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

  const renderUsageCard = (
    title: string,
    icon: string,
    used: number,
    total: number,
    unit: string,
    formatValue?: (value: number) => string
  ) => {
    const percentage = getUsagePercentage(used, total);
    const color = getUsageColor(percentage);
    const displayUsed = formatValue ? formatValue(used) : `${used} ${unit}`;
    const displayTotal = formatValue ? formatValue(total) : `${total} ${unit}`;

    return (
      <Card sx={{ p: 3, height: '100%' }}>
        <Stack spacing={3}>
          {/* Header */}
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: `${color}.lighter`,
                color: `${color}.main`,
              }}
            >
              <Iconify icon={icon} width={24} />
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h6" color="text.primary">
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {displayUsed} of {displayTotal}
              </Typography>
            </Box>
          </Stack>

          {/* Progress */}
          <Stack spacing={1}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Usage
              </Typography>
              <Typography variant="body2" color={`${color}.main`} fontWeight="medium">
                {percentage.toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={percentage}
              color={color}
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: 'grey.200',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                },
              }}
            />
          </Stack>

          {/* Stats */}
          <Stack direction="row" spacing={2}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Used
              </Typography>
              <Typography variant="h6" color="text.primary">
                {displayUsed}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Available
              </Typography>
              <Typography variant="h6" color="text.primary">
                {formatValue ? formatValue(total - used) : `${total - used} ${unit}`}
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Card>
    );
  };

  const renderOverviewCard = () => {
    if (!usageData) return null;

    const storagePercentage = getUsagePercentage(usageData.storage.used, usageData.storage.total);
    const didPercentage = getUsagePercentage(usageData.did.used, usageData.did.total);
    const bundlePercentage = getUsagePercentage(usageData.bundle.used, usageData.bundle.total);

    const overallUsage = (storagePercentage + didPercentage + bundlePercentage) / 3;
    const overallColor = getUsageColor(overallUsage);

    return (
      <Card sx={{ p: 3, height: '100%' }}>
        <Stack spacing={3} alignItems="center">
          <Typography variant="h6" color="text.primary">
            Overall Usage
          </Typography>

          <Box sx={{ position: 'relative', display: 'inline-flex' }}>
            <CircularProgress
              variant="determinate"
              value={overallUsage}
              size={120}
              thickness={6}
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
              <Typography variant="h4" color={`${overallColor}.main`} fontWeight="bold">
                {overallUsage.toFixed(0)}%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Used
              </Typography>
            </Box>
          </Box>

          <Stack spacing={1} sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Storage
              </Typography>
              <Typography variant="body2" color="text.primary">
                {storagePercentage.toFixed(1)}%
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                DID Numbers
              </Typography>
              <Typography variant="body2" color="text.primary">
                {didPercentage.toFixed(1)}%
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Bundle
              </Typography>
              <Typography variant="body2" color="text.primary">
                {bundlePercentage.toFixed(1)}%
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8, ...sx }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Card sx={{ p: 3, textAlign: 'center', ...sx }}>
        <Stack spacing={2} alignItems="center">
          <Iconify icon="solar:danger-triangle-bold" width={48} color="error.main" />
          <Typography variant="h6" color="error.main">
            Failed to load usage data
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please try refreshing the page or contact support if the problem persists.
          </Typography>
          <Button
            variant="contained"
            onClick={handleRefresh}
            startIcon={<Iconify icon="solar:refresh-bold" />}
          >
            Retry
          </Button>
        </Stack>
      </Card>
    );
  }

  if (!usageData) {
    return (
      <Card sx={{ p: 3, textAlign: 'center', ...sx }}>
        <Typography variant="body1" color="text.secondary">
          No usage data available
        </Typography>
      </Card>
    );
  }

  return (
    <Box sx={sx}>
      <Stack spacing={3}>
        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h4" color="text.primary">
            Usage Dashboard
          </Typography>
          <Button
            variant="outlined"
            onClick={handleRefresh}
            startIcon={<Iconify icon="solar:refresh-bold" />}
            disabled={isLoading}
          >
            Refresh
          </Button>
        </Stack>

        {/* Usage Cards */}
        <Grid container spacing={3}>
          {/* Overview Card */}
          <Grid item xs={12} md={4}>
            {renderOverviewCard()}
          </Grid>

          {/* Storage Usage */}
          <Grid item xs={12} md={4}>
            {renderUsageCard(
              'Storage',
              'solar:database-bold',
              usageData.storage.used,
              usageData.storage.total,
              'bytes',
              formatBytes
            )}
          </Grid>

          {/* DID Numbers */}
          <Grid item xs={12} md={4}>
            {renderUsageCard(
              'DID Numbers',
              'solar:phone-bold',
              usageData.did.used,
              usageData.did.total,
              'numbers'
            )}
          </Grid>

          {/* Bundle Usage */}
          <Grid item xs={12} md={6}>
            {renderUsageCard(
              'Bundle',
              'solar:box-bold',
              usageData.bundle.used,
              usageData.bundle.total,
              'units'
            )}
          </Grid>

          {/* Quick Actions */}
          <Grid item xs={12} md={6}>
            <Card sx={{ p: 3, height: '100%' }}>
              <Stack spacing={3}>
                <Typography variant="h6" color="text.primary">
                  Quick Actions
                </Typography>
                <Stack spacing={2}>
                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<Iconify icon="solar:card-bold" />}
                    onClick={() => {
                      // Handle upgrade action
                    }}
                  >
                    Upgrade Plan
                  </Button>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Iconify icon="solar:phone-bold" />}
                    onClick={() => {
                      // Handle buy DID action
                    }}
                  >
                    Buy DID Numbers
                  </Button>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Iconify icon="solar:box-bold" />}
                    onClick={() => {
                      // Handle buy bundle action
                    }}
                  >
                    Buy Bundle
                  </Button>
                </Stack>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Stack>
    </Box>
  );
}
