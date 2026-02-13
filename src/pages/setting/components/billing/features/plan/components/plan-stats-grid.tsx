import { alpha } from '@mui/material/styles';
import { Box, Grid2 as Grid, Typography } from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { formatPrice } from '../../../utils/format-price';
import QuantitySelector from '../../../shared/ui/quantity-selector';

type Props = {
  daysUntilRenewal: number;
  t: (key: string) => string;
  subscription: any;
  fetchSubscriptions: () => void;
  isSuperAdmin: boolean;
  allCoupons: any[];
};

export function PlanStatsGrid({
  daysUntilRenewal,
  t,
  subscription,
  fetchSubscriptions,
  isSuperAdmin,
  allCoupons,
}: Props) {
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 6, sm: 3 }}>
        <Box
          sx={(theme) => ({
            textAlign: 'center',
            p: 2,
            borderRadius: 2,
            bgcolor:
              theme.palette.mode === 'dark'
                ? alpha(theme.palette.primary.dark, 0.15)
                : alpha(theme.palette.primary.light, 0.08),
          })}
        >
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {daysUntilRenewal}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            {t('DAYS_LEFT')}
          </Typography>
        </Box>
      </Grid>
      <Grid size={{ xs: 6, sm: 3 }}>
        <Box
          sx={(theme) => ({
            textAlign: 'center',
            p: 2,
            borderRadius: 2,
            bgcolor:
              theme.palette.mode === 'dark'
                ? alpha(theme.palette.primary.dark, 0.15)
                : alpha(theme.palette.primary.light, 0.08),
          })}
        >
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {subscription?.addons?.length || 0}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            {t('ADDONS')}
          </Typography>
        </Box>
      </Grid>
      <Grid size={{ xs: 6, sm: 3 }}>
        <Box
          sx={(theme) => ({
            textAlign: 'center',
            p: 2,
            borderRadius: 2,
            bgcolor:
              theme.palette.mode === 'dark'
                ? alpha(theme.palette.primary.dark, 0.15)
                : alpha(theme.palette.primary.light, 0.08),
          })}
        >
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {subscription ? convertUTCToLocal(subscription?.plan?.startDate).date : '-'}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            {t('START_DATE')}
          </Typography>
        </Box>
      </Grid>
      <Grid size={{ xs: 6, sm: 3 }}>
        <QuantitySelector
          quantity={subscription?.plan?.quantity || 1}
          fetchSubscriptions={fetchSubscriptions}
          isSuperAdmin={isSuperAdmin}
          subscription={subscription}
          planPrice={formatPrice(subscription?.plan?.price || 0)}
          allCoupons={[
            {
              id: 'none',
              name: 'No applicable coupons',
              label: t('NO_APPLICABLE_COUPONS'),
            },
            ...(allCoupons?.filter((coupon: any) =>
              coupon?.item_constraints?.some(
                (constraint: any) =>
                  constraint?.constraint === 'specific' &&
                  constraint?.item_price_ids?.includes(subscription?.plan?.id)
              )
            ) ?? []),
          ]}
        />
      </Grid>
    </Grid>
  );
}
