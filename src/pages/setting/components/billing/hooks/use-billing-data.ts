import type { RootState } from 'src/redux/store';

import { useEffect, useCallback, useRef } from 'react';

import { useTranslate } from 'src/locales';
import { useAppDispatch, useAppSelector } from 'src/hook/hooks';

import { getCurrencySymbol } from 'src/components/pricing/view';

import { transformAddons } from '../utils/billing-transformers';
import { useBillingErrorHandler } from './use-billing-error-handler';
import { setLoading, setBillingData, setActiveSubscription } from '../slice/billingSlice';
import {
  useGetPlanListMutation,
  useGetAddonsListMutation,
  useGetSubscriptionListMutation,
} from '../slice/billingApi';

import type { SubscriptionData } from '../types';

export function useBillingData(isTenant = false, fetchOnMount = true) {
  const { t } = useTranslate('translation');
  const dispatch = useAppDispatch();
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);
  const { handleError } = useBillingErrorHandler();

  const {
    activeSubscription: subscription,
    plans,
    addonsData,
    loading,
  } = useAppSelector((state) => state.billing);
  console.log('🚀 ~ useBillingData ~ subscription:', subscription?.plan);

  const currency =
    addonsData.length > 0 ? addonsData[0]?.options?.[0]?.currency_code || 'SAR' : 'SAR';

  const [getSubscriptionList] = useGetSubscriptionListMutation();
  const [getPlanList] = useGetPlanListMutation();
  const [getAddonsList] = useGetAddonsListMutation();

  const tenantId = loginApiData && 'tenantId' in loginApiData ? loginApiData.tenantId : undefined;

  // 🔒 Prevent multiple calls
  const hasFetchedRef = useRef(false);

  const fetchData = useCallback(async () => {
    if (!tenantId || hasFetchedRef.current) return;

    hasFetchedRef.current = true;
    dispatch(setLoading(true));

    let currentSub: SubscriptionData | null = null;
    let processedPlans: any[] = [];
    let transformedAddons: any[] = [];

    // 1. Fetch Plans
    try {
      const plansRes = await getPlanList({
        filters: [],
        globalSearch: '',
        page: 1,
        limit: 34,
      }).unwrap();

      processedPlans = Array.isArray(plansRes?.data)
        ? plansRes.data.map((plan: any) => ({
            ...plan,
            features: Object.entries(plan?.features || {})
              .filter(([_, value]) => value === true)
              .map(([key]) => key),
            planCurrency: getCurrencySymbol(plan?.currency || 'USD'),
            currency: plan?.currency || 'USD',
            active: false, // Will update after fetching subscription
            name: plan?.name || 'Plan',
            price: plan?.price || 0,
            period_unit: plan?.period || 'month',
            period: plan?.period || 'month',
            description: plan?.description || '',
            quotas: plan?.quotas || {},
            categoryTitle: t('SUBSCRIPTION_PLANS'),
            categoryDescription: t('SUBSCRIPTION_DESCRIPTION'),
            item_type: 'plan',
          }))
        : [];
    } catch (error) {
      handleError(error, 'Fetching plans');
    }

    // 2. Fetch Subscription
    let currentPlanId: string | null = null;
    try {
      const subsRes = await getSubscriptionList({
        filters: [
          { fieldname: 'status', search: 'active' },
          { fieldname: 'tenantId', search: tenantId },
        ],
        globalSearch: '',
        page: 1,
        limit: 34,
      }).unwrap();

      if (subsRes?.data && subsRes?.data.length > 0) {
        const items = subsRes.data[0];
        const planItem = items?.subscription_items?.find((i: any) => i.item_type === 'plan');
        currentPlanId = planItem?.item_price_id || null;

        // Find plan details from processedPlans
        const planDetails = processedPlans.find((p) => p.id === currentPlanId);

        currentSub = {
          addons:
            items?.subscription_items
              ?.filter((i: any) => i.item_type !== 'plan')
              ?.map((item: any) => ({
                ...item,
                addonName: item?.name ?? '',
                id: item?.item_price_id ?? '',
              })) || [],
          plan: {
            ...items,
            ...(planDetails || {}),
            id: currentPlanId,
            subscriptionId: items?.id,
            startDate: items?.current_term_start ? new Date(items.current_term_start * 1000) : null,
            endDate: items?.current_term_end ? new Date(items.current_term_end * 1000) : null,
            currency: items?.currency_code || 'USD',
          },
        };
      } else {
        currentSub = { addons: [], plan: null };
      }
    } catch (error) {
      handleError(error, 'Fetching subscription');
      currentSub = { addons: [], plan: null };
    }

    // 3. Fetch Addons
    let rawAddons: any[] = [];
    try {
      const addonsRes = await getAddonsList({
        filters: [],
        globalSearch: '',
        page: 1,
        limit: 34,
      }).unwrap();

      if (addonsRes?.data?.addOns) {
        rawAddons = addonsRes.data.addOns;
      }
    } catch (error) {
      handleError(error, 'Fetching addons');
    }

    // Update Plan Active Status logic
    if (currentPlanId) {
      processedPlans = processedPlans.map((plan) => ({
        ...plan,
        active: currentPlanId === plan?.id,
      }));
    }

    // Combine and Transform
    transformedAddons = transformAddons([...processedPlans, ...rawAddons], t);

    // Batch Updates
    dispatch(setActiveSubscription(currentSub));
    dispatch(setBillingData({ plans: processedPlans, addonsData: transformedAddons }));
    dispatch(setLoading(false));
  }, [tenantId]);

  useEffect(() => {
    if (fetchOnMount) {
      fetchData();
    }
  }, []);

  // 🔁 Manual refresh support
  const refresh = () => {
    hasFetchedRef.current = false;
    fetchData();
  };

  return {
    subscription,
    plans,
    addonsData,
    currency,
    loading,
    refresh,
    isStarter: subscription?.plan?.name?.includes('Startup'),
    isPremium: subscription?.plan?.name?.includes('Enterprise'),
    noActivePlan: !loading && !subscription,
  };
}
