import { useTranslate } from 'src/locales';

import { useBillingData } from '../../../hooks/use-billing-data';
import {
  calculateDaysUntilRenewal,
  calculateProgressPercentage,
} from '../../../utils/billing-formatters';

/**
 * Custom hook for managing current plan data and calculations.
 * Provides subscription details, renewal information, and progress tracking.
 *
 * @returns Object with subscription data and calculated values
 */
export const useCurrentPlan = () => {
  const { t } = useTranslate('translation');
  const {
    subscription,
    loading,
    refresh: fetchSubscriptions,
    isStarter,
    isPremium,
  } = useBillingData(false, false);

  // Calculate days until renewal using centralized utility
  const daysUntilRenewal = subscription?.plan?.endDate
    ? calculateDaysUntilRenewal(subscription.plan.endDate)
    : 0;

  // Calculate billing cycle progress using centralized utility
  const progressPercentage =
    subscription?.plan?.startDate && subscription?.plan?.endDate
      ? calculateProgressPercentage(subscription.plan.startDate, subscription.plan.endDate)
      : 0;

  return {
    t,
    subscription,
    loading,
    fetchSubscriptions,
    isStarter,
    isPremium,
    daysUntilRenewal,
    progressPercentage,
  };
};
