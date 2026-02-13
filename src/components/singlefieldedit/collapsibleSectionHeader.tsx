import { Box, Chip, IconButton, Typography } from '@mui/material';

import { Iconify } from '../iconify';

export const CollapsibleSectionHeader = ({
  title,
  icon,
  expanded,
  onToggle,
  badgeCount,
}: {
  title: string;
  icon: string;
  expanded: boolean;
  onToggle: () => void;
  badgeCount?: number;
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      cursor: 'pointer',
      py: 1,
      px: 1,
      borderRadius: 1.5,
      backgroundColor: (theme) =>
        expanded
          ? theme.palette.mode === 'light'
            ? 'grey.50'
            : 'rgba(255, 255, 255, 0.04)'
          : 'transparent',
      border: '1px solid',
      borderColor: (theme) =>
        expanded ? (theme.palette.mode === 'light' ? 'grey.300' : 'grey.700') : 'transparent',
      transition: (theme) =>
        theme.transitions.create(['background-color', 'border-color', 'box-shadow']),
      '&:hover': {
        backgroundColor: (theme) =>
          theme.palette.mode === 'light' ? 'grey.100' : 'rgba(255, 255, 255, 0.08)',
      },
    }}
    onClick={onToggle}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          borderRadius: 1,
          backgroundColor: (theme) =>
            expanded
              ? theme.palette.primary.main
              : theme.palette.mode === 'light'
                ? 'grey.200'
                : 'rgba(255, 255, 255, 0.08)',
          color: expanded ? 'common.white' : 'text.secondary',
          mr: 1.5,
          transition: (theme) => theme.transitions.create(['background-color', 'color']),
        }}
      >
        <Iconify icon={icon} width={18} />
      </Box>

      <Typography
        variant="subtitle2"
        fontWeight={700}
        sx={{
          color: 'text.primary',
          textTransform: 'uppercase',
          letterSpacing: 1,
          fontSize: '0.75rem',
        }}
      >
        {title}
      </Typography>

      {badgeCount !== undefined && badgeCount > 0 && (
        <Chip
          label={badgeCount}
          size="small"
          color="primary"
          sx={{
            ml: 1.5,
            height: 18,
            minWidth: 18,
            fontSize: '0.7rem',
            fontWeight: 700,
          }}
        />
      )}
    </Box>

    <IconButton
      size="small"
      sx={{
        color: 'text.disabled',
        pointerEvents: 'none',
        transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: (theme) => theme.transitions.create('transform'),
      }}
    >
      <Iconify icon="solar:alt-arrow-down-bold-duotone" width={20} />
    </IconButton>
  </Box>
);
