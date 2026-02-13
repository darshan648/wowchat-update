import { useDispatch } from 'react-redux';
import { useEffect, useCallback } from 'react';

import { setActiveSubscription } from 'src/pages/setting/components/billing/slice/billingSlice';
import { useGetSubscriptionListMutation } from 'src/pages/setting/components/billing/slice/billingApi';

import { getTenantId, getTenantName } from './permission-utils';

export function useActiveSubscriptionEffect(loginApiData: unknown) {
  const dispatch = useDispatch();
  const [getSubscriptionList] = useGetSubscriptionListMutation();

  const tenantId =
    loginApiData && typeof loginApiData === 'object' && 'tenantId' in loginApiData
      ? (loginApiData.tenantId as string)
      : null;

  const fetchSubscriptions = useCallback(async () => {
    if (!tenantId) {
      dispatch(setActiveSubscription(null));
      return;
    }

    try {
      const response = await getSubscriptionList({
        filters: [
          { fieldname: 'status', search: 'active' },
          { fieldname: 'tenantId', search: tenantId },
        ],
        globalSearch: '',
        page: 1,
        limit: 10,
      }).unwrap();

      console.log('🚀 ~ useActiveSubscriptionEffect ~ response?.data:', response?.data);
      if (response?.success && response?.data) {
        dispatch(setActiveSubscription(response?.data[0]));
      } else {
        dispatch(setActiveSubscription(null));
      }
    } catch {
      dispatch(setActiveSubscription(null));
    }
  }, [dispatch, getSubscriptionList, tenantId]);

  useEffect(() => {
    const tenantName = getTenantName(loginApiData);

    if (!tenantId) return;
    if (!tenantName || tenantName === 'MASTER') return;

    fetchSubscriptions();
  }, [fetchSubscriptions, tenantId, loginApiData]);
}
