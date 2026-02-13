import { Box, Typography } from '@mui/material';

// ----------------------------------------------------------------------

interface MessageDateDividerProps {
  date: Date;
  t: (key: string) => string;
}

export function MessageDateDivider({ date, t }: MessageDateDividerProps) {
  const getDateLabel = (dateObj: Date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (dateObj.toDateString() === today.toDateString()) return t('TODAY');
    if (dateObj.toDateString() === yesterday.toDateString()) return t('YESTERDAY');

    return dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const dateLabel = getDateLabel(date);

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
          bgcolor: (theme) => (theme.palette.mode === 'light' ? 'grey.300' : 'grey.600'),
          color: 'text.primary',
          px: 1.5,
          py: 0.5,
          borderRadius: 1,
        }}
      >
        {dateLabel}
      </Typography>
    </Box>
  );
}
