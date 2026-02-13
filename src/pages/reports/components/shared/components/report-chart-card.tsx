import type { CardProps } from '@mui/material/Card';

import { usePopover } from 'minimal-shared/hooks';
import { memo, useMemo, useCallback } from 'react';

import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import CardHeader from '@mui/material/CardHeader';
import { Box, MenuItem, MenuList, IconButton } from '@mui/material';

import { fNumber } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';
import { Chart, useChart, ChartSelect } from 'src/components/chart';

// ----------------------------------------------------------------------

type Props = CardProps & {
  title?: string;
  subheader?: string;
  chart: {
    colors?: string[];
    series: {
      name: string;
      categories: string[];
      data: {
        name: string;
        data: number[];
      }[];
    }[];
    options?: any;
  };
  options?: any;
  groupBy: string;
  setCustomFilters?: any;
  isGettingMessageDetail?: boolean;
  handleExportFile: any;
  isFilterVisible?: boolean;
};

export const ReportChartCard = memo(function ReportChartCard({
  title,
  subheader,
  chart,
  sx,
  options,
  setCustomFilters,
  groupBy,
  isGettingMessageDetail,
  handleExportFile,
  isFilterVisible = false,
  ...other
}: Props) {
  const theme = useTheme();
  const menuActions = usePopover();

  const { t } = useTranslate('translation');

  // Memoize chart colors
  const chartColors = useMemo(
    () => [theme.palette.primary.main, theme.palette.error.main, theme.palette.warning.main],
    [theme.palette.primary.main, theme.palette.error.main, theme.palette.warning.main]
  );

  // Memoize chart options
  const chartOptions = useChart({
    chart: { stacked: true },
    colors: chartColors,
    stroke: { width: 0 },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'left',
    },
    xaxis: { categories: chart?.series?.[0]?.categories || [t('NO_DATA')] },
    tooltip: { y: { formatter: (value: number) => fNumber(value) } },
    plotOptions: { bar: { columnWidth: '40%' } },
    ...chart?.options,
  });

  const handleChangeSeries = useCallback(
    (newValue: string) => {
      if (setCustomFilters)
        setCustomFilters((Prev: any) => ({
          ...Prev,
          groupBy: newValue,
        }));
    },
    [setCustomFilters]
  );

  const currentSeries = useMemo(() => chart?.series?.[0], [chart?.series]);

  const renderMenuActions = useCallback(
    () => (
      <CustomPopover
        open={menuActions.open}
        anchorEl={menuActions.anchorEl}
        onClose={menuActions.onClose}
        slotProps={{ arrow: { placement: 'top-center' } }}
      >
        <MenuList>
          <MenuItem onClick={handleExportFile}>
            <Iconify icon="solar:export-bold" />
            {`${t('EXPORT')}`}
          </MenuItem>
        </MenuList>
      </CustomPopover>
    ),
    [menuActions.open, menuActions.anchorEl, menuActions.onClose, handleExportFile, t]
  );

  return (
    <Card sx={sx} {...other}>
      <CardHeader
        title={title}
        action={
          <Box sx={{ display: 'flex ', justifyContent: 'space-between', width: '105%' }}>
            {isFilterVisible && (
              <ChartSelect
                options={options.map((option: any) => option.value)}
                value={groupBy}
                onChange={handleChangeSeries}
              />
            )}

            <IconButton onClick={menuActions.onOpen}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Box>
        }
        sx={{ mb: 0.5 }}
      />

      {renderMenuActions()}
      <Chart
        key={groupBy}
        type="bar"
        series={currentSeries?.data}
        options={chartOptions}
        slotProps={{ loading: { p: 2.5 } }}
        sx={{
          pl: 1,
          py: 2.5,
          pr: 2.5,
          height: 575,
        }}
        isGettingMessageDetail={isGettingMessageDetail}
      />
    </Card>
  );
});
