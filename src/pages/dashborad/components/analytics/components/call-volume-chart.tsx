import type { CardProps } from '@mui/material/Card';
import type { ChartOptions } from 'src/components/chart';

import { useCallback } from 'react';

import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';

import { Chart, useChart, ChartLegends, ChartLoading } from 'src/components/chart';

// ----------------------------------------------------------------------

type Props = CardProps & {
  title?: string;
  subheader?: string;
  chart: {
    colors?: string[];
    categories?: string[];
    series: {
      name: string;
      data: {
        name: string;
        data: number[];
      }[];
    }[];
    options?: ChartOptions;
  };
  setCallFilter?: (value: string) => void;
  callFilter?: any;
  isGettingCallGraphDetail?: boolean;
};

export function CallVolumeChart({
  title,
  subheader,
  callFilter,
  setCallFilter,
  chart,
  sx,
  isGettingCallGraphDetail,
  ...other
}: Props) {
  const theme = useTheme();
  const options = ['Last 7 days', 'Last 2 days'];

  // Fallback if chart data is missing or malformed
  const hasValidData =
    chart &&
    Array.isArray(chart.categories) &&
    chart.categories.length > 0 &&
    Array.isArray(chart.series) &&
    chart.series.length > 0;

  const chartColors = chart?.colors ?? [theme.palette.primary.main, theme.palette.info.main];

  const chartOptions = useChart({
    colors: chartColors,
    xaxis: { categories: chart?.categories ?? ['No Data'] },
    ...chart?.options,
  });

  const handleChangeSeries = useCallback(
    (newValue: string) => {
      if (typeof setCallFilter === 'function') {
        setCallFilter(newValue);
      }
    },
    [setCallFilter]
  );

  const currentSeries = chart?.series.find((i) => i.name === callFilter?.label);

  const renderFallback = () => <ChartLoading type="area" sx={{ loading: { p: 2.5 } }} />;

  return (
    <Card sx={sx} {...other}>
      {/* <CardHeader
        title={title}
        subheader={subheader}
        action={
          <ChartSelect options={options} value={callFilter} onChange={handleChangeSeries} />
        }
        sx={{ mb: 3 }}
      /> */}

      {/* {!hasValidData || !currentSeries && !isGettingCallGraphDetail? (
        <Box sx={{ px: 3, py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            No data available for the selected time range.
          </Typography>
        </Box>
      ) : ( */}
      <>
        <ChartLegends
          colors={chartOptions?.colors}
          labels={currentSeries?.data.map((item) => item.name)}
          sx={{ px: 3, gap: 3 }}
        />

        <Chart
          type="area"
          series={currentSeries?.data}
          options={chartOptions}
          slotProps={{ loading: { p: 2.5 } }}
          sx={{
            pl: 1,
            pb: 2.5,
            pr: 2.5,
            height: '90%',
          }}
          isGettingCallGraphDetail={isGettingCallGraphDetail}
        />
      </>
      {/* )} */}
    </Card>
  );
}
