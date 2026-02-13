import { m } from 'framer-motion';

import { Box, Card, Stack, Button, Grid2 as Grid, Typography, CardContent } from '@mui/material';

import PlanStarterIcon from 'src/assets/icons/plan-starter-icon';
import PlanPremiumIcon from 'src/assets/icons/plan-premium-icon';

import { Iconify } from 'src/components/iconify';

import { formatPrice } from '../../../utils/format-price';

const MotionCard = m(Card);

type Props = {
  isStarter: boolean;
  isPremium: boolean;
  t: (key: string) => string;
  subscription: any;
  changeTab: (tab: string) => void;
};

export function PlanStatusCard({ isStarter, isPremium, t, subscription, changeTab }: Props) {
  return (
    <MotionCard
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      elevation={4}
      sx={(theme) => ({
        mb: 4,
        borderRadius: 3,
        position: 'relative',
        overflow: 'hidden',
        border: `1px solid ${theme.palette.divider}`,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, ${theme.palette.success.dark}, ${theme.palette.success.main})`,
        },
      })}
    >
      <CardContent sx={{ p: 4 }}>
        <Grid container spacing={3} alignItems="end" justifyContent="space-between">
          <Grid size={{ xs: 12, md: 12 }}>
            <Stack
              direction="row"
              alignItems="flex-start"
              spacing={3}
              sx={{ mb: 3 }}
              justifyContent="space-between"
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {isStarter && <PlanStarterIcon sx={{ width: 64 }} />}
                {isPremium && <PlanPremiumIcon sx={{ width: 64 }} />}
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                    {isStarter && t('STARTUP_PLAN')}
                    {isPremium && t('ENTERPRISE_PLAN')}
                    {!isStarter && !isPremium && subscription?.plan?.name}
                  </Typography>
                  <Iconify icon="lucide-saudi-riyal" sx={{ mr: 0.5 }} />
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    {formatPrice(subscription?.plan?.price || 0)} {t('USER')}/{' '}
                    {subscription?.plan?.period_unit === 'month' ? t('MONTH') : t('YEAR')}
                  </Typography>
                </Box>
              </Box>
              <Grid size={{ xs: 12, md: 4 }}>
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={() => changeTab('upgrade')}
                  startIcon={<Iconify icon="solar:rocket-bold" />}
                  sx={(theme) => ({
                    bgcolor: 'primary.contrastText',
                    color: 'primary.main',
                    border: `1px solid ${theme.palette.primary.main}`,
                    '&:hover': { bgcolor: 'grey.100' },
                    borderRadius: 2,
                    py: 1.5,
                  })}
                >
                  {t('CHANGE_PLAN')}
                </Button>
              </Grid>
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
    </MotionCard>
  );
}
