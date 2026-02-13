import type { CardProps } from '@mui/material/Card';
import type { PaletteColorKey } from 'src/theme/core';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fNumber } from 'src/utils/format-number';

import { Image } from 'src/components/image';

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

export function ChannelSummaryCard({
  sx,
  icon,
  title,
  total,
  color = 'primary',
  trend,
  ...other
}: Props) {
  const theme = useTheme();

  return (
    <Card
      sx={[
        {
          py: 4,
          pl: 3,
          pr: 3,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 3,
          background: `linear-gradient(135deg, ${theme.vars.palette.background.paper} 0%, ${theme.vars.palette.background.neutral} 100%)`,
          border: `1px solid ${theme.vars.palette.divider}`,
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: theme.shadows[8],
            borderColor: theme.vars.palette[color].light,
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {/* Background decorative elements */}
      <Box
        sx={(theme1) => ({
          top: -60,
          right: -60,
          width: 120,
          height: 120,
          opacity: 0.08,
          borderRadius: '50%',
          position: 'absolute',
          background: theme1.vars.palette[color].main,
        })}
      />

      <Box
        sx={(theme2) => ({
          top: 20,
          right: 20,
          width: 80,
          height: 80,
          opacity: 0.04,
          borderRadius: '50%',
          position: 'absolute',
          background: theme2.vars.palette[color].main,
        })}
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ flexGrow: 1, zIndex: 1, position: 'relative' }}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              background: `linear-gradient(45deg, ${theme.vars.palette[color].main}, ${theme.vars.palette[color].dark})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              mb: 1,
            }}
          >
            {fNumber(total)}
          </Typography>

          <Typography
            variant="subtitle2"
            component="div"
            sx={{
              color: 'text.secondary',
              fontWeight: 500,
              fontSize: '0.875rem',
            }}
          >
            {title}
          </Typography>

          {trend && (
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1.5 }}>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  px: 1,
                  py: 0.25,
                  borderRadius: 1,
                  backgroundColor: trend.isPositive
                    ? theme.vars.palette.success.light
                    : theme.vars.palette.error.light,
                  color: trend.isPositive
                    ? theme.vars.palette.success.dark
                    : theme.vars.palette.error.dark,
                  fontSize: '0.75rem',
                  fontWeight: 600,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {trend.isPositive ? '↗' : '↘'} {Math.abs(trend.value)}%
                </Typography>
              </Box>
              <Typography
                variant="caption"
                sx={{
                  ml: 1,
                  color: 'text.secondary',
                  fontWeight: 500,
                }}
              >
                from last period
              </Typography>
            </Box>
          )}
        </Box>

        <Box sx={{ position: 'relative', zIndex: 2 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 2,
              background: `linear-gradient(135deg, ${theme.vars.palette[color].main}20, ${theme.vars.palette[color].light}20)`,
              backdropFilter: 'blur(8px)',
              border: `1px solid ${theme.vars.palette[color].light}30`,
            }}
          >
            <Image
              src={icon}
              alt={title}
              sx={{
                width: 32,
                height: 32,
                filter: `drop-shadow(0 4px 8px ${theme.vars.palette[color].main}40)`,
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Animated accent line */}
      <Box
        sx={(theme3) => ({
          bottom: 0,
          left: 0,
          width: '100%',
          height: 3,
          position: 'absolute',
          background: `linear-gradient(90deg, ${theme.vars.palette[color].main}, ${theme.vars.palette[color].light})`,
          opacity: 0.8,
        })}
      />
    </Card>
  );
}
