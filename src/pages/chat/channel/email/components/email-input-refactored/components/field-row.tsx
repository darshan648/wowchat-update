import { varAlpha } from 'minimal-shared/utils';

import { Box, useTheme, Typography } from '@mui/material';

type FieldRowProps = {
  label: string;
  value: React.ReactNode;
  right?: React.ReactNode;
  divider?: boolean;
};

export function FieldRow({ label, value, right, divider = true }: FieldRowProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        px: 2,
        py: 1,
        borderBottom: divider
          ? `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.12)}`
          : 'none',
      }}
    >
      <Typography
        sx={{
          width: 40,
          mr: 2,
          fontSize: 13,
          color: 'text.secondary',
          fontWeight: 600,
        }}
      >
        {label}
      </Typography>

      <Box sx={{ flex: 1, minWidth: 0 }}>{value}</Box>

      {right && <Box sx={{ ml: 1 }}>{right}</Box>}
    </Box>
  );
}
