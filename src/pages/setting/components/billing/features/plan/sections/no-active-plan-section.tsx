import { m } from 'framer-motion';

import {
  Box,
  Card,
  Stack,
  Button,
  Avatar,
  Skeleton,
  Container,
  Typography,
  CardContent,
  Grid2 as Grid,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAppDispatch } from 'src/hook/hooks';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

import { setActiveTab } from '../../../slice/billingSlice';
import { useBillingData } from '../../../hooks/use-billing-data';
import { useRegisterOnChargebeeMutation } from '../../../slice/billingApi';

const MotionCard = m(Card);

export function NoActivePlan({ changeTab, isSuperAdmin }: any) {
  const { t } = useTranslate('translation');
  const dispatch = useAppDispatch();
  const { refresh: fetchSubscriptions } = useBillingData(false, false);
  const [registerOnChargebee, { isLoading }] = useRegisterOnChargebeeMutation();

  if (isLoading) {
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
  const handleRegisterPlan = () => {
    registerOnChargebee({})
      .unwrap()
      .then((response) => {
        if (response.success) {
          fetchSubscriptions?.();
          dispatch(setActiveTab('currentPlan'));
          toast.success(t('SUBSCRIPTION_UPDATE_SUCCESS'));
        } else {
          toast.error(t('SUBSCRIPTION_UPDATE_FAILED'));
        }
      })
      .catch((error) => {
        toast.error(t('SOMETHING_WENT_WRONG'));
        console.error('❌ ~ handleQuantitySubmit ~ error:', error);
      });
  };
  // =================================================================================================================

  return (
    <Container
      maxWidth={false}
      sx={{ py: 4, display: 'flex', height: '100%', alignItems: 'center', width: '100%' }}
    >
      <m.div
        initial={{ opacity: 0, width: '100%' }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {/* No Active Plan State */}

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
            border: `1px solid ${theme.palette.warning.main}`,
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: `linear-gradient(90deg, ${theme.palette.warning.dark}, ${theme.palette.warning.main})`,
            },
          })}
        >
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            <Stack spacing={3} alignItems="center">
              <Avatar
                sx={(theme) => ({
                  bgcolor: theme.palette.warning.main,
                  width: 80,
                  height: 80,
                })}
              >
                <Iconify icon="solar:crown-line-duotone" width={40} />
              </Avatar>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  {t('NO_ACTIVE_PLAN')}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  {t('NO_ACTIVE_PLAN_DESC')}
                </Typography>
                {isSuperAdmin && (
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleRegisterPlan}
                    startIcon={<Iconify icon="solar:rocket-bold" />}
                    sx={{ borderRadius: 2, px: 4 }}
                    disabled={!isSuperAdmin}
                  >
                    {t('REGISTER_FOR_PLAN')}
                  </Button>
                )}
              </Box>
            </Stack>
          </CardContent>
        </MotionCard>

        {/* Show message about add-ons */}
        {/* <MotionCard
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          elevation={2}
          sx={{ py: 6, textAlign: 'center', borderRadius: 3 }}
        >
          <Stack spacing={3} alignItems="center">
            <Avatar
              sx={(theme) => ({
                bgcolor: theme.palette.grey[100],
                width: 80,
                height: 80,
              })}
            >
              <Iconify
                icon="solar:layers-line-duotone"
                width={40}
                sx={{ color: 'text.disabled' }}
              />
            </Avatar>
            <Box>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 700 }}>
                {t('ADDONS_AVAILABLE_AFTER_PLAN')}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {t('ADDONS_AVAILABLE_AFTER_PLAN_DESC')}
              </Typography>
            </Box>
          </Stack>
        </MotionCard> */}
      </m.div>
    </Container>
  );
}
