import './styles.css';

import { Suspense, forwardRef } from 'react';
import { useIsClient } from 'minimal-shared/hooks';
import { mergeClasses } from 'minimal-shared/utils';

import { styled } from '@mui/material/styles';

import lazyWithReload from 'src/utils/lazyWithReload';

import { chartClasses } from './classes';
import { ChartLoading } from './components';

import type { ChartProps } from './types';

// ----------------------------------------------------------------------

const LazyChart = lazyWithReload(() =>
  import('react-apexcharts').then((module) => ({ default: module.default }))
);

export const Chart = forwardRef<HTMLDivElement, ChartProps>((props, ref) => {
  const {
    type,
    series = [{ name: '', data: [0] }],
    options,
    slotProps,
    className,
    sx,
    isGettingMessageDetail,
    isGettingticketCallDetail,
    isGettingCallGraphDetail,
    ...other
  } = props;

  const isClient = useIsClient();

  const renderFallback = () => <ChartLoading type={type} sx={slotProps?.loading} />;

  // Parent component
  const isLoading = isGettingMessageDetail || isGettingticketCallDetail || isGettingCallGraphDetail;

  return (
    <ChartRoot
      ref={ref}
      dir="ltr"
      className={mergeClasses([chartClasses.root, className])}
      sx={sx}
      {...other}
    >
      {!isLoading ? (
        <Suspense fallback={renderFallback()}>
          <LazyChart
            type={type}
            series={series}
            options={options}
            width="100%"
            height="100%"
          />
        </Suspense>
      ) : (
        renderFallback()
      )}
    </ChartRoot>
  );
});

// ----------------------------------------------------------------------

const ChartRoot = styled('div')(({ theme }) => ({
  width: '100%',
  flexShrink: 0,
  position: 'relative',
  borderRadius: theme.shape.borderRadius * 1.5,
}));
