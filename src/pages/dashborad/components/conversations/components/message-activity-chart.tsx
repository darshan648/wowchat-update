import type { CardProps } from '@mui/material/Card';
import type { ChartOptions } from 'src/components/chart';

import { useCallback } from 'react';

import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';

import { Chart, useChart, ChartLegends } from 'src/components/chart';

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
    options?: ChartOptions;
  };
  setMessageFilter?: any;
  messageFilter?: any;
  totalStatistics: any;
  isGettingMessageDetail: boolean;
};

export function MessageActivityChart({
  title,
  subheader,
  chart,
  sx,
  setMessageFilter,
  messageFilter,
  totalStatistics,
  isGettingMessageDetail,
  ...other
}: Props) {
  const theme = useTheme();
  const options = ['Last 7 days', 'Last 2 days'];
  // const [selectedSeries, setSelectedSeries] = useState(messageFilter);

  const currentSeries = chart?.series?.find((i) => i.name === messageFilter?.label);

  const chartColors = chart?.colors ?? [
    theme.palette.primary.dark,
    theme.palette.warning.main,
    theme.palette.info.main,
  ];

  const chartOptions = useChart({
    stroke: { width: 2, colors: ['transparent'] },
    colors: chartColors,
    xaxis: { categories: currentSeries?.categories || ['No Data'] },
    tooltip: {
      y: {
        formatter: (value: number) => value.toLocaleString(),
      },
    },
    ...chart.options,
  });

  const handleChangeSeries = useCallback((newValue: string) => {
    // setSelectedSeries(newValue);
    setMessageFilter(newValue);
  }, []);

  return (
    <Card sx={sx} {...other}>
      {/* <CardHeader
        title={title}
        subheader={subheader}
        action={
          <ChartSelect options={options} value={messageFilter} onChange={handleChangeSeries} />
        }
        sx={{ mb: 3 }}
      /> */}

      <ChartLegends
        colors={chartOptions?.colors}
        labels={chart?.series?.[0]?.data?.map((item) => item.name) || []}
        values={totalStatistics}
        sx={{ px: 3, gap: 3 }}
      />

      <Chart
        type="bar"
        series={currentSeries?.data}
        options={chartOptions}
        slotProps={{ loading: { p: 2.5 } }}
        sx={{
          pl: 1,
          py: 2.5,
          pr: 2.5,
          height: 320,
        }}
        isGettingMessageDetail={isGettingMessageDetail}
      />
    </Card>
  );
}
