import { m } from 'framer-motion';

import { Stack, Skeleton, Container, Grid2 as Grid } from '@mui/material';

import { useAppDispatch } from 'src/hook/hooks';

import { setActiveTab } from '../../../slice/billingSlice';
import { useCurrentPlan } from '../hooks/use-current-plan';
import { PlanStatsGrid } from '../components/plan-stats-grid';
import { PlanStatusCard } from '../components/plan-status-card';
import { PlanAddonsGrid } from '../components/plan-addons-grid';
import { PlanRenewalProgress } from '../components/plan-renewal-progress';

// ----------------------------------------------------------------------

type Props = {
  isSuperAdmin: boolean;
  allCoupons?: any[];
};

function NewCurrentPlan({ isSuperAdmin, allCoupons = [] }: Props) {
  const dispatch = useAppDispatch();
  const changeTab = (tab: string) => dispatch(setActiveTab(tab));
  const {
    t,
    subscription,
    loading,
    fetchSubscriptions,
    isStarter,
    isPremium,
    daysUntilRenewal,
    progressPercentage,
  } = useCurrentPlan();

  if (loading) {
    return (
      <Container maxWidth={false} sx={{ py: 4 }}>
        <Stack spacing={3}>
          <Skeleton variant="rounded" height={200} />
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Skeleton variant="rounded" height={400} />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Skeleton variant="rounded" height={400} />
            </Grid>
          </Grid>
        </Stack>
      </Container>
    );
  }

  return (
    <Container maxWidth={false} sx={{ py: 4 }}>
      <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
        {/* Current Plan Status */}
        <PlanStatusCard
          isStarter={isStarter ?? false}
          isPremium={isPremium ?? false}
          t={t}
          subscription={subscription}
          changeTab={changeTab}
        />

        {/* Stats Grid */}
        <PlanStatsGrid
          daysUntilRenewal={daysUntilRenewal}
          t={t}
          subscription={subscription}
          fetchSubscriptions={fetchSubscriptions}
          isSuperAdmin={isSuperAdmin}
          allCoupons={allCoupons}
        />

        {/* Renewal Progress */}
        <PlanRenewalProgress progressPercentage={progressPercentage} t={t} />

        {/* Active Add-ons */}
        <PlanAddonsGrid subscription={subscription} t={t} changeTab={changeTab} />
      </m.div>
    </Container>
  );
}

export default NewCurrentPlan;
