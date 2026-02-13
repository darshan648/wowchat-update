import type { Theme } from '@mui/material/styles';
import type { CardProps } from '@mui/material/Card';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { fNumber } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = CardProps & {
  title: string;
  totalcall: string;
  duration?: string;
  type: string;
  calltime?: string;
  color?: string;
  isShowCalltime?: boolean;
  trend?: {
    value: number;
    isPositive: boolean;
  };
};

export function CallSummaryCard({
  title,
  duration,
  totalcall,
  type,
  calltime,
  color = 'primary.main',
  sx,
  isShowCalltime = false,
  trend,
  ...other
}: Props) {
  function getPaletteColorValue(colorString: string, theme: Theme): string {
    const [colorKey, shadeKey = 'main'] = colorString.split('.') as [string, string];

    const paletteEntry = theme.palette[colorKey as keyof typeof theme.palette];
    if (paletteEntry && typeof paletteEntry === 'object' && shadeKey in paletteEntry) {
      return (paletteEntry as any)[shadeKey] || '#ccc';
    }

    return '#ccc';
  }

  const theme = useTheme();
  const { t } = useTranslate('translation');

  // Get icon and description based on call type
  const getCallTypeInfo = () => {
    switch (type) {
      case 'incoming_calls':
        return {
          icon: 'solar:arrow-left-down-linear',
          description: t('INCOMING_CALLS_DESC', 'Calls received from customers'),
          tooltip: t('INCOMING_CALLS_TOOLTIP', 'Total calls received from customers'),
        };
      case 'outgoing_calls':
        return {
          icon: 'solar:arrow-right-up-linear',
          description: t('OUTGOING_CALLS_DESC', 'Calls made to customers'),
          tooltip: t('OUTGOING_CALLS_TOOLTIP', 'Total calls made to customers'),
        };
      case 'missed_calls':
        return {
          icon: 'mage:phone-missed-call-fill',
          description: t('MISSED_CALLS_DESC', 'Calls that were not answered'),
          tooltip: t('MISSED_CALLS_TOOLTIP', 'Calls that were not answered by agents'),
        };
      case 'total_calls':
        return {
          icon: 'fluent:call-16-filled',
          description: t('TOTAL_CALLS_DESC', 'Sum of all call activities'),
          tooltip: t('TOTAL_CALLS_TOOLTIP', 'Combined total of all call types'),
        };
      default:
        return {
          icon: 'fluent:call-16-filled',
          description: '',
          tooltip: '',
        };
    }
  };

  const callTypeInfo = getCallTypeInfo();

  // Format duration for better readability
  const formatDurationForDisplay = (durationStr?: string) => {
    if (!durationStr) return '';

    // Remove the "second" part if it's 0 seconds and show cleaner format
    return durationStr.replace(', 0 seconds', '').replace('0 seconds, ', '');
  };

  const renderTrendIndicator = () => {
    if (!trend) return null;

    const isPositive = trend.isPositive;
    const trendValue = Math.abs(trend.value);

    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          color: isPositive ? 'success.main' : 'error.main',
          fontSize: '0.75rem',
          fontWeight: 600,
        }}
      >
        <Iconify
          icon={isPositive ? 'solar:arrow-right-up-linear' : 'solar:arrow-right-down-linear'}
          width={16}
        />
        {trendValue}%
      </Box>
    );
  };

  const renderDuration = () => (
    <Tooltip title={t('AVERAGE_CALL_DURATION', 'Total call duration')} arrow>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mt: 1,
          p: 1,
          borderRadius: 1,
          backgroundColor: alpha(getPaletteColorValue(color, theme), 0.08),
          border: `1px solid ${alpha(getPaletteColorValue(color, theme), 0.12)}`,
        }}
      >
        <Box
          sx={{
            width: 24,
            height: 24,
            display: 'flex',
            borderRadius: '50%',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: alpha(getPaletteColorValue(color, theme), 0.16),
            color: getPaletteColorValue(color, theme),
          }}
        >
          <Iconify width={16} icon="mingcute:time-line" />
        </Box>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            {t('DURATION', 'Duration')}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {formatDurationForDisplay(calltime)}
          </Typography>
        </Box>
      </Box>
    </Tooltip>
  );

  return (
    <Tooltip title={callTypeInfo.tooltip} arrow placement="top">
      <Card
        sx={[
          {
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            transition: 'all 0.2s ease-in-out',
            border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
            borderRadius: 2,
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: theme.shadows[8],
              borderColor: alpha(getPaletteColorValue(color, theme), 0.3),
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...other}
      >
        {/* Header with Icon and Trend */}
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              display: 'flex',
              borderRadius: 2,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: alpha(getPaletteColorValue(color, theme), 0.12),
              color: getPaletteColorValue(color, theme),
            }}
          >
            <Iconify width={24} icon={callTypeInfo.icon} />
          </Box>
          {renderTrendIndicator()}
        </Box>

        {/* Content */}
        <Box sx={{ flexGrow: 1 }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: 'text.secondary',
              fontSize: '0.875rem',
              fontWeight: 500,
              mb: 0.5,
            }}
          >
            {title}
          </Typography>

          <Typography
            variant="h3"
            sx={{
              mb: 1,
              background: `linear-gradient(135deg, ${getPaletteColorValue(color, theme)}, ${alpha(getPaletteColorValue(color, theme), 0.8)})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 'bold',
            }}
          >
            {fNumber(totalcall)}
          </Typography>

          {/* Description */}
          {callTypeInfo.description && (
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                lineHeight: 1.4,
                display: 'block',
              }}
            >
              {callTypeInfo.description}
            </Typography>
          )}
        </Box>

        {/* Duration Section */}
        {isShowCalltime && calltime && renderDuration()}

        {/* Visual Indicator Bar */}
        <Box
          sx={{
            height: 4,
            borderRadius: 2,
            backgroundColor: alpha(getPaletteColorValue(color, theme), 0.2),
            mt: 2,
            position: 'relative',
            overflow: 'hidden',
            '&::after': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              height: '100%',
              width: '70%',
              backgroundColor: getPaletteColorValue(color, theme),
              borderRadius: 2,
            },
          }}
        />
      </Card>
    </Tooltip>
  );
}
