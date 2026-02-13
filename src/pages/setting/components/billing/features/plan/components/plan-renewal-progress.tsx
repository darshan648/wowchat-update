import { Box, Stack, Typography, LinearProgress } from '@mui/material';

type Props = {
  progressPercentage: number;
  t: (key: string) => string;
};

export function PlanRenewalProgress({ progressPercentage, t }: Props) {
  return (
    <Box sx={{ mt: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="body2" sx={{ opacity: 0.9 }}>
          {t('BILLING_CYCLE_PROGRESS')}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {Math.round(progressPercentage)}% {t('COMPLETE')}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={progressPercentage}
        sx={{
          height: 12,
          borderRadius: 6,
          bgcolor: 'grey.200',
          '& .MuiLinearProgress-bar': {
            borderRadius: 6,
          },
        }}
      />
    </Box>
  );
}
