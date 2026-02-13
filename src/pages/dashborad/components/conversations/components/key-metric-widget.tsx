import type { BoxProps } from '@mui/material/Box';
import type { ChartOptions } from 'src/components/chart';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card'; // ✅ Corrected import
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { fNumber } from 'src/utils/format-number';

import { useChart } from 'src/components/chart';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = BoxProps & {
  icon: string;
  title: string;
  total: number;
  upadtehref: string;
  chart: {
    colors?: string[];
    series: number;
    options?: ChartOptions;
  };
};

export function KeyMetricWidget({ title, total, icon, chart, sx, upadtehref, ...other }: Props) {
  const theme = useTheme();

  const chartColors = chart.colors ?? [theme.palette.primary.light, theme.palette.primary.main];

  const chartOptions = useChart({
    chart: {
      sparkline: { enabled: true },
      dropShadow: {
        enabled: true,
        blur: 4,
        opacity: 0.1,
      },
    },
    stroke: { width: 0 },
    fill: {
      type: 'gradient',
      gradient: {
        shade: 'dark',
        type: 'vertical',
        colorStops: [
          { offset: 0, color: chartColors[0], opacity: 0.9 },
          { offset: 100, color: chartColors[1], opacity: 0.7 },
        ],
      },
    },
    plotOptions: {
      radialBar: {
        hollow: {
          size: '65%',
          background: 'transparent',
        },
        track: {
          background: alpha(theme.palette.grey[500], 0.08),
          strokeWidth: '100%',
        },
        dataLabels: {
          name: { show: false },
          value: {
            offsetY: 8,
            color: theme.palette.text.primary,
            fontSize: theme.typography.h5.fontSize as string,
            fontWeight: theme.typography.fontWeightBold,
            fontFamily: theme.typography.fontFamily,
          },
        },
      },
    },
    ...chart.options,
  });

  return (
    <Box
      component={Card}
      sx={[
        {
          p: 4,
          position: 'relative',
          borderRadius: 3,
          overflow: 'hidden',
          background: `linear-gradient(135deg, ${alpha(
            theme.palette.background.paper,
            0.9
          )} 0%, ${theme.palette.background.paper} 100%)`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
          boxShadow: theme.shadows[4],
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: theme.shadows[8],
            borderColor: alpha(theme.palette.primary.main, 0.2),
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {/* Background Pattern */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '100%',
          height: '100%',
          background: `radial-gradient(circle at top right, ${alpha(
            theme.palette.primary.light,
            0.05
          )} 0%, transparent 50%)`,
          pointerEvents: 'none',
        }}
      />

      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={3}>
        {/* Content Section */}
        <Stack spacing={2} sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: 'text.secondary',
              fontWeight: 500,
              opacity: 0.8,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              fontSize: '0.75rem',
            }}
          >
            {title}
          </Typography>

          <Link
            component={RouterLink}
            href={upadtehref}
            sx={{
              typography: 'h4',
              fontWeight: 700,
              color: 'text.primary',
              textDecoration: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease-in-out',
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              '&:hover': {
                transform: 'translateX(2px)',
                opacity: 0.9,
              },
            }}
          >
            {fNumber(total)}
          </Link>
        </Stack>

        {/* Icon Section */}
        <Box
          sx={{
            position: 'relative',
            width: 80,
            height: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: `linear-gradient(135deg, ${alpha(
              chartColors[0],
              0.1
            )} 0%, ${alpha(chartColors[1], 0.1)} 100%)`,
            borderRadius: '50%',
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          }}
        >
          <Iconify
            icon={icon}
            width={36}
            height={36}
            sx={{
              color: chartColors[1],
              opacity: 0.9,
              filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))',
            }}
          />

          {/* Animated Ring */}
          <Box
            sx={{
              position: 'absolute',
              top: -2,
              left: -2,
              right: -2,
              bottom: -2,
              border: `2px solid ${alpha(chartColors[1], 0.3)}`,
              borderRadius: '50%',
              animation: 'pulse 2s infinite',
            }}
          />
        </Box>
      </Stack>

      {/* Hover Overlay */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `linear-gradient(135deg, ${alpha(
            theme.palette.primary.main,
            0.02
          )} 0%, transparent 100%)`,
          opacity: 0,
          transition: 'opacity 0.3s ease-in-out',
          pointerEvents: 'none',
          '&:hover': {
            opacity: 1,
          },
        }}
      />

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.7;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </Box>
  );
}
