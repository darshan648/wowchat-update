import { useState, useEffect } from 'react';

import { Box, Chip, Paper, alpha, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

export default function QuickTips() {
  const { t } = useTranslate('translation');

  const [currentTip, setCurrentTip] = useState(0);

  const quickTips = [
    t('TIP_FILTER_DATA'),
    t('TIP_CALL_METRICS'),
    t('TIP_CONVERSATIONS'),
    t('TIP_CHANNELS'),
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % quickTips.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [quickTips.length]);

  return (
    <Paper
      sx={{
        p: 2,
        mb: 3,
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
        border: '1px solid',
        borderColor: (theme) => alpha(theme.palette.primary.main, 0.1),
        borderRadius: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
        <Chip label={t('QUICK_TIP')} size="small" color="primary" variant="outlined" />
        <Typography variant="body2" sx={{ flexGrow: 1 }}>
          {quickTips[currentTip]}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {quickTips.map((_, index) => (
            <Box
              key={index}
              onClick={() => setCurrentTip(index)}
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: currentTip === index ? 'primary.main' : 'grey.400',
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  bgcolor: currentTip === index ? 'primary.main' : 'grey.600',
                },
              }}
            />
          ))}
        </Box>
      </Box>
    </Paper>
  );
}
