import type { CardProps } from '@mui/material/Card';
import type { PaletteColorKey } from 'src/theme/core';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fNumber } from 'src/utils/format-number';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

type Props = CardProps & {
  icon: string;
  title: string;
  total: number;
  color?: PaletteColorKey;
  trend?: {
    value: number;
    isPositive: boolean;
  };
};

export function ConversationStatusCard({
  sx,
  icon,
  title,
  total,
  color = 'primary',
  trend,
  ...other
}: Props) {
  return (
    <Card
      sx={[
        {
          p: 3,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 3,
          backgroundColor: 'background.paper',
          border: (theme) => `1px solid ${theme.palette.divider}`,
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: (theme) => theme.shadows[8],
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {/* Background decorative elements */}
      <Box
        sx={(theme) => ({
          top: -20,
          right: -20,
          width: 120,
          height: 120,
          opacity: 0.1,
          borderRadius: '50%',
          position: 'absolute',
          backgroundColor: theme.palette[color].light,
        })}
      />

      <Box
        sx={(theme) => ({
          top: 40,
          right: 40,
          width: 80,
          height: 80,
          opacity: 0.05,
          borderRadius: '50%',
          position: 'absolute',
          backgroundColor: theme.palette[color].main,
        })}
      />

      {/* Content */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          position: 'relative',
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="subtitle2"
            component="div"
            sx={{
              color: 'text.secondary',
              fontWeight: 500,
              fontSize: '0.875rem',
              mb: 0.5,
            }}
          >
            {title}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 1 }}>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 700,
                color: (theme) => theme.palette[color].main,
              }}
            >
              {fNumber(total)}
            </Typography>

            {trend && (
              <Box
                sx={(theme) => ({
                  px: 1,
                  py: 0.25,
                  borderRadius: 2,
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.25,
                  backgroundColor: trend.isPositive
                    ? alpha(theme.palette.success.main, 0.12)
                    : alpha(theme.palette.error.main, 0.12),
                  color: trend.isPositive ? theme.palette.success.main : theme.palette.error.main,
                })}
              >
                <span>{trend.isPositive ? '↗' : '↘'}</span>
                {trend.value}%
              </Box>
            )}
          </Box>
        </Box>

        {/* Icon Container */}
        <Box
          sx={(theme) => ({
            width: 56,
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 2.5,
            backgroundColor: theme.palette[color].main,
            boxShadow: `0 8px 16px ${alpha(theme.palette[color].main, 0.3)}`,
            ml: 2,
            flexShrink: 0,
          })}
        >
          <SvgColor
            src={icon}
            sx={{
              width: 28,
              height: 28,
              color: 'white',
            }}
          />
        </Box>
      </Box>

      {/* Bottom accent line */}
      <Box
        sx={(theme) => ({
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 3,
          backgroundColor: theme.palette[color].main,
          borderBottomLeftRadius: 3,
          borderBottomRightRadius: 3,
        })}
      />
    </Card>
  );
}
