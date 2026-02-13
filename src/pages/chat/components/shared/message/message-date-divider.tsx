import { Box, Typography, useTheme } from '@mui/material';

// ----------------------------------------------------------------------

type Props = {
  date: Date;
};

export function MessageDateDivider({ date }: Props) {
  const theme = useTheme();

  const getDateLabel = (dateInput: Date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (dateInput.toDateString() === today.toDateString()) return 'Today';
    if (dateInput.toDateString() === yesterday.toDateString()) return 'Yesterday';

    return dateInput.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        my: 2,
      }}
    >
      <Typography
        variant="caption"
        sx={{
          bgcolor: theme.palette.mode === 'light' ? 'grey.300' : 'grey.600',
          color: 'text.primary',
          px: 1.5,
          py: 0.5,
          borderRadius: 1,
        }}
      >
        {getDateLabel(date)}
      </Typography>
    </Box>
  );
}
