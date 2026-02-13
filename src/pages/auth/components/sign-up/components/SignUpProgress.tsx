import { Box, Typography, LinearProgress } from '@mui/material';

import type { SignUpProgressProps } from '../types';

/**
 * Multi-step progress indicator
 */
export function SignUpProgress({ activeStep, t }: SignUpProgressProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Typography variant="body2" color="text.secondary">
        {t('STEP')} {activeStep + 1} {t('OF')} 3
      </Typography>
      <LinearProgress
        variant="determinate"
        value={(activeStep + 1) * 33.33}
        sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
      />
    </Box>
  );
}
