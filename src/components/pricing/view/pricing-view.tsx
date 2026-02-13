import type { RootState } from 'src/redux/store';

import { useState, useEffect } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Box, Switch, useTheme } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { AuthLoader } from 'src/pages/auth/shared';
import CardDetailsDialog from 'src/pages/setting/components/billing/shared/dialogs/payment-dialog';
import {
  useGetPlanListMutation,
  useProcessPaymentMutation,
  useGetSubscriptionListMutation,
} from 'src/pages/setting/components/billing/slice/billingApi';

import { toast } from 'src/components/snackbar';
import { PlanComparison } from 'src/components/plan-comparison';

import { PricingCard } from '../pricing-card';

// Move arrowIcon to top of file for proper hoisting
const arrowIcon = (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10.2147 30.6123C6.71243 22.9891 10.1906 14.9695 17.1738 11.0284C24.2834 7.01748 33.9187 7.08209 41.1519 10.6817C42.6578 11.4331 41.4507 13.5427 39.9511 12.945C33.399 10.3368 25.7611 10.0919 19.3278 13.1729C16.5269 14.4946 14.2131 16.6643 12.7143 19.3746C10.7314 22.9202 11.202 26.5193 11.6878 30.3396C11.8055 31.2586 10.5388 31.3074 10.2147 30.6123Z"
      fill="#919EAB"
      fillOpacity="0.24"
    />
    <path
      d="M11.8126 39.0341C9.56032 35.9944 6.83856 32.7706 6.01828 28.9795C5.98242 28.8458 5.99937 28.7036 6.0656 28.5821C6.13183 28.4607 6.24226 28.3694 6.374 28.3271C6.50573 28.2849 6.64867 28.295 6.77316 28.3553C6.89765 28.4157 6.99414 28.5216 7.04263 28.6511C8.43444 31.8092 10.4092 34.463 12.553 37.1099C13.8625 35.3195 14.915 33.2716 16.4773 31.7142C16.6164 31.5741 16.8007 31.4879 16.9974 31.471C17.1941 31.4541 17.3905 31.5075 17.5515 31.6218C17.7125 31.736 17.8277 31.9037 17.8767 32.095C17.9257 32.2863 17.9052 32.4887 17.8189 32.6663C16.5996 35.0298 15.0564 37.2116 13.2339 39.1484C13.1391 39.2464 13.0238 39.3222 12.8963 39.3703C12.7688 39.4185 12.6321 39.4378 12.4963 39.4268C12.3604 39.4159 12.2286 39.375 12.1104 39.3071C11.9922 39.2392 11.8905 39.1459 11.8126 39.0341Z"
      fill="#919EAB"
      fillOpacity="0.24"
    />
  </svg>
);

type PlanData = {
  id: string;
  name: string;
  permissions: Record<string, unknown>;
  price: number;
  subType: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  features: string[];
  active: boolean;
  planCurrency: string;
  period_unit: string;
};

type Props = {
  t: any;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  plan: PlanData;
  currentPlan?: PlanData;
  estimateItem?: any;
};

type pricingViewProps = {
  allCoupons?: any[];
  isTenant?: boolean;
};
// Type guard to check if loginApiData is a successful login response
const isSuccessfulLogin = (data: any): data is { tenantId: string } =>
  data && typeof data === 'object' && 'tenantId' in data && typeof data.tenantId === 'string';

export function PricingView({ allCoupons = [], isTenant = false }: pricingViewProps) {
  const { t } = useTranslate('translation');
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);
  const confirmMenu = useBoolean();
  const theme = useTheme();

  const [selectedPlan, setSelectedPlan] = useState<any>('');

  const [currentPlan, setCurrentPlan] = useState<any>(null);
  const [loader, setLoader] = useState(true);
  const [planList, setPlanList] = useState<any>([]);

  const [getSubscriptionList] = useGetSubscriptionListMutation();
  const [getPlanList] = useGetPlanListMutation();
  const [processPayment] = useProcessPaymentMutation();

  const [checked, setChecked] = useState<boolean>(false);

  const fetchData = async () => {
    try {
      setLoader(true);

      const getPlanListPayload = {
        filters: [],
        globalSearch: '',
        page: 1,
        limit: 34,
      };

      const getSubscriptionListPayload = {
        filters: [
          { fieldname: 'status', search: 'active' },
          {
            fieldname: 'tenantId',
            search: isSuccessfulLogin(loginApiData) ? loginApiData.tenantId : '',
          },
        ],
        globalSearch: '',
        page: 1,
        limit: 34,
      };

      // Fetch plan list first (this is essential)
      let planListRes = null;
      let activePlanId = null;

      try {
        const planListResult = await getPlanList(getPlanListPayload).unwrap();
        if (planListResult?.success) {
          planListRes = planListResult;
        } else {
          throw new Error('Plan list response was not successful');
        }
      } catch (planError) {
        console.error('❌ Failed to fetch plan list:', planError);
        toast.error(t('PLAN_LIST_FETCH_FAILED'));
        setLoader(false);
        return;
      }

      // Try to fetch subscription list (this is optional for plan display)
      try {
        const subscriptionResult = await getSubscriptionList(getSubscriptionListPayload).unwrap();
        if (
          subscriptionResult?.success &&
          Array.isArray(subscriptionResult?.data) &&
          subscriptionResult.data.length > 0
        ) {
          const items = subscriptionResult.data[0];
          const planItem = items?.subscription_items?.find(
            (item: any) => item.item_type === 'plan'
          );
          activePlanId = planItem
            ? { item_price_id: planItem.item_price_id, quantity: planItem.quantity }
            : null;
        } else {
          console.warn('⚠️ No active subscription found or subscription data incomplete');
        }
      } catch (subscriptionError) {
        console.warn(
          '⚠️ Failed to fetch subscription list (continuing without active plan):',
          subscriptionError
        );
        // Don't show error toast for subscription failure - just continue without active plan
      }

      // Process plans regardless of subscription status
      const processedPlans =
        planListRes?.data
          ?.map((plan: any) => ({
            ...plan,
            features: Object.entries(plan?.features || {})
              .filter(([_, value]) => value === true)
              .map(([key]) => key),
            planCurrency: getCurrencySymbol(plan?.currency || 'USD'),
            active: activePlanId?.item_price_id === plan?.id,
            name: plan?.name || 'Plan',
            price: plan?.price || 0,
            period_unit: plan?.period || 'month',
            quantity: activePlanId?.quantity || 1,
          }))
          ?.sort((a: any, b: any) => {
            const order = ['Startup', 'Enterprise']; // priority order
            const aIndex = order.findIndex((key) =>
              a.name.toLowerCase().includes(key.toLowerCase())
            );
            const bIndex = order.findIndex((key) =>
              b.name.toLowerCase().includes(key.toLowerCase())
            );

            // Plans in order array come first
            if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
            if (aIndex !== -1) return -1;
            if (bIndex !== -1) return 1;

            // Otherwise keep original order or sort by price
            return a.price - b.price;
          }) || [];

      setPlanList(processedPlans);

      // Set current active plan if found
      const activePlan = processedPlans?.find((plan: any) => plan.active);
      if (activePlan) {
        setCurrentPlan(activePlan);
      }

      setLoader(false);
    } catch (error) {
      setLoader(false);
      toast.error(t('PLAN_LIST_FETCH_FAILED'));
      console.error('❌ Unexpected error in fetchData:', error);
    }
  };
  useEffect(() => {
    if (isSuccessfulLogin(loginApiData) && loginApiData.tenantId) {
      fetchData();
    } else {
      console.warn('⚠️ No tenantId found in loginApiData');
      setLoader(false);
    }
  }, [loginApiData]);

  useEffect(() => {
    if (planList?.length > 0) {
      const activePlan = planList?.find((plan: any) => plan.active)?.period_unit || 'month';
      if (activePlan === 'month') {
        setChecked(false);
        return;
      }
      if (activePlan === 'year') {
        setChecked(true);
      }
    }
  }, [planList]);

  const handleSubscriptionBtnClick = async (planId: string, coupon: any) => {
    if (!planId) {
      console.warn('No planId provided');
      return;
    }

    const Plan = planList?.find((plan: { id: string }) => plan.id === planId);

    if (!Plan) {
      console.error(`Plan with id ${planId} not found`);
      return;
    }

    confirmMenu.onTrue();

    // Store plan along with coupon
    setSelectedPlan({
      ...Plan,
      ...(coupon && coupon.id !== 'none' && { couponId: coupon?.id || coupon?.couponId }),
    });
  };

  const [estimateItem, setEstimateItem] = useState<any>(null);
  const cardDialog = useBoolean(false); // instead of useState

  const handleSubmitData = async (item: any) => {
    confirmMenu.onFalse();

    if (!selectedPlan?.id || !selectedPlan?.item_id) {
      toast.error(t('SUBSCRIPTION_FAILED'));
      return;
    }

    // Save the estimate item in state
    setEstimateItem(item);

    // Open card dialog
    cardDialog.onTrue();
  };

  const onSuccess = (data: { id: string; status: string }) => {
    const { id, status } = data;

    if (status === 'paid') {
      toast.success(t('PAYMENT_SUCCESS'));
    } else if (status === 'failed' || status === 'cancelled') {
      toast.error(t('PAYMENT_FAILED'));
    } else {
      console.warn('Unknown payment status:', status);
    }
  };

  const handlePlanDurationChange = (e: any) => {
    setChecked(e.target.checked);
  };

  const handlePaymentCardClose = (status: any) => {
    cardDialog.onFalse();
    // Define statuses where we want to reset
    const resetStatuses = ['success', 'failed'];

    if (resetStatuses.includes(status)) {
      fetchData();
    }
  };

  const hasMonthly = planList.some((p: any) => p?.period_unit === 'month');
  const hasYearly = planList.some((p: any) => p?.period_unit === 'year');
  const showSwitch = hasMonthly && hasYearly;

  if (loader) return <AuthLoader />;

  return (
    <>
      {/* {isLoading && <AuthLoader />} */}
      <Container sx={{ pt: { xs: 3, md: 4 }, pb: 3 }}>
        {planList.length > 0 ? (
          <>
            {showSwitch && (
              <Box sx={{ mt: 3, mb: 5, position: 'relative' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography
                    variant="overline"
                    sx={{ textTransform: 'capitalize', fontSize: '0.925rem' }}
                  >
                    {t('MONTHLY')}
                  </Typography>

                  <Switch
                    checked={checked}
                    onChange={handlePlanDurationChange}
                    sx={{ mx: 1 }}
                    inputProps={{
                      id: 'yearly-pricing-switch',
                      'aria-label': 'Yearly pricing switch',
                    }}
                  />

                  <Box sx={{ position: 'relative' }}>
                    <Box
                      sx={{
                        bottom: 12,
                        display: 'flex',
                        position: 'absolute',
                        direction: theme.direction,
                        ...(theme.direction === 'rtl' ? { right: 12 } : { left: 12 }),
                      }}
                    >
                      {arrowIcon}
                      <Box
                        component="span"
                        sx={{
                          whiteSpace: 'nowrap',
                          color: 'success.main',
                          typography: 'overline',
                          textTransform: 'capitalize',
                        }}
                      >
                        {t('POPULAR')}
                      </Box>
                    </Box>

                    <Typography
                      variant="overline"
                      sx={{ textTransform: 'capitalize', fontSize: '0.925rem' }}
                    >
                      {t('YEARLY')}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}
            <Box
              sx={{
                display: 'grid',
                gap: 3,
                justifyContent: 'center',
                gridTemplateColumns: {
                  xs: '1fr',
                  md: 'repeat(2, 1fr)',
                },
              }}
            >
              {planList
                .filter((plan: any) => {
                  if (checked) {
                    return plan.period_unit === 'year';
                  } else {
                    return plan.period_unit === 'month';
                  }
                })
                .map((card: any, index: any) => (
                  <PricingCard
                    key={index}
                    card={card}
                    index={index}
                    handleSubscriptionBtnClick={handleSubscriptionBtnClick}
                    isTenant={isTenant}
                    allCoupons={[
                      {
                        id: 'none',
                        name: 'No applicable coupons',
                        label: t('NO_APPLICABLE_COUPONS'),
                      },
                      ...(allCoupons?.filter((coupon: any) =>
                        coupon.item_constraints?.some(
                          (constraint: any) =>
                            constraint.constraint === 'specific' &&
                            constraint.item_price_ids?.includes(card.id)
                        )
                      ) ?? []),
                    ]}
                  />
                ))}
            </Box>
          </>
        ) : (
          <Box
            sx={{
              py: 25,
              textAlign: 'center',
            }}
          >
            <Typography variant="h4" gutterBottom>
              {t('NO_PLANS_AVAILABLE')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('PLANS_UPDATING_MESSAGE')}
            </Typography>
          </Box>
        )}
      </Container>

      {confirmMenu.value && (
        <PlanComparison
          open={confirmMenu.value}
          onClose={() => confirmMenu.onFalse()}
          plan={selectedPlan}
          currentPlan={currentPlan}
          onConfirm={handleSubmitData}
          planId={selectedPlan?.id}
          currentPlanId={currentPlan?.id}
          showActions={false}
          sx={{ mt: 2 }}
          isTenant={isTenant}
        />
      )}

      <CardDetailsDialog
        open={cardDialog.value}
        onClose={handlePaymentCardClose}
        onSuccess={onSuccess}
        estimateItem={estimateItem || null}
        selectedPlan={selectedPlan || null}
        currency={estimateItem?.currency_code || 'SAR'}
        cardDetailsKey="changePlan"
        isSuperAdmin={isTenant}
        actionPayload={{
          planId: selectedPlan?.id,
          packagesId: selectedPlan?.item_id,
          ...(selectedPlan?.couponId &&
            selectedPlan?.couponId !== 'none' && { couponId: selectedPlan?.couponId || '' }),
        }}
      />
    </>
  );
}

const currencyLocaleMap: Record<string, string> = {
  SAR: 'ar-SA',
  INR: 'hi-IN',
  USD: 'en-US',
  EUR: 'fr-FR',
  GBP: 'en-GB',
  // fallback locales
};

export function getCurrencySymbol(currencyCode: string): string {
  try {
    const locale = currencyLocaleMap[currencyCode] || 'en'; // fallback to 'en' if not found

    const formatted = (0).toLocaleString(locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

    return formatted.replace(/[\d.,\s]/g, '').trim();
  } catch {
    return currencyCode; // fallback if something fails
  }
}
