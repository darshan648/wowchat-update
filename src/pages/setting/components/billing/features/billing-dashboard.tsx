import type { RootState } from 'src/redux/store';

import { varAlpha } from 'minimal-shared/utils';
import React, { useMemo, useEffect, useCallback } from 'react';

import { Box, Tab, Card, Tabs } from '@mui/material';

import { useTranslate } from 'src/locales';
import { AuthLoader } from 'src/pages/auth/shared';
import { useAppDispatch, useAppSelector } from 'src/hook/hooks';

import { Iconify } from 'src/components/iconify';
import { PricingView } from 'src/components/pricing/view';
import { UsageAnalytics } from 'src/components/usage-analytics';

import AddOnView from './plan/views/add-on-view';
import InvoiceListView from './invoice/invoice-list';
import { setActiveTab } from '../slice/billingSlice';
import { useBillingData } from '../hooks/use-billing-data';
import NewCurrentPlan from './plan/views/current-plan-view';
import { PlanAddOnView } from './plan/views/plan-add-on-view';
import { NoActivePlan } from './plan/sections/no-active-plan-section';

export default function BillingTabs() {
  const { t } = useTranslate('translation');
  const dispatch = useAppDispatch();
  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);

  // ✅ REDUX STATE
  const { activeTab: currentTab } = useAppSelector((state) => state.billing);

  // ✅ HOOKS
  const { noActivePlan, loading } = useBillingData();

  const handleFilterStatus = useCallback(
    (_: React.SyntheticEvent, newValue: string) => dispatch(setActiveTab(newValue)),
    [dispatch]
  );

  const handleTabChange = useCallback((name: string) => dispatch(setActiveTab(name)), [dispatch]);

  const isSuperAdmin =
    loginApiData && 'role' in loginApiData && loginApiData.role === 'Super Admin';

  // ✅ Dynamically set tabs based on noActivePlan
  const BILLING_TAB_OPTIONS = useMemo(() => {
    if (noActivePlan) {
      return [
        {
          value: 'plan_addons',
          label: t('PLAN_AND_ADDONS'),
          icon: 'solar:layers-bold-duotone',
          visible: true,
        },
      ];
    }

    return [
      {
        value: 'currentPlan',
        label: t('CURRENT_PLAN_ADOON'),
        icon: 'solar:wallet-bold-duotone',
        visible: true,
      },
      {
        value: 'upgrade',
        label: t('CHANGE_PLAN'),
        icon: 'solar:rocket-bold-duotone',
        visible: true,
      },
      {
        value: 'addons',
        label: t('ADDONS'),
        icon: 'solar:layers-bold-duotone',
        visible: true,
      },
      {
        value: 'usage',
        label: t('USAGE'),
        icon: 'solar:chart-square-bold-duotone',
        visible: true,
      },
      {
        value: 'invoices',
        label: t('INVOICES'),
        icon: 'solar:bill-list-bold-duotone',
        visible: true,
      },
    ];
  }, [t, noActivePlan]);

  const currentTabOption = BILLING_TAB_OPTIONS.find((tab) => tab.value === currentTab);
  const isTabVisible = currentTabOption?.visible;

  // ✅ Auto-switch tab if no active plan
  useEffect(() => {
    if (noActivePlan && currentTab !== 'plan_addons') {
      dispatch(setActiveTab('plan_addons'));
    }
  }, [noActivePlan, currentTab, dispatch]);

  return (
    <Card variant="outlined" sx={{ borderRadius: 2, p: 2, minHeight: '75vh' }}>
      {loading ? (
        <AuthLoader />
      ) : (
        <>
          <Box sx={{ mb: 2 }}>
            <Tabs
              value={currentTab}
              onChange={handleFilterStatus}
              sx={(theme) => ({
                boxShadow: `inset 0 -2px 0 0 ${varAlpha(theme.vars.palette.grey['500Channel'], 0.08)}`,
              })}
            >
              {BILLING_TAB_OPTIONS.filter((tab) => tab.visible).map((tab) => (
                <Tab
                  key={tab.value}
                  icon={<Iconify icon={tab.icon} />}
                  iconPosition="start"
                  value={tab.value}
                  label={tab.label}
                />
              ))}
            </Tabs>
          </Box>

          {isTabVisible ? (
            (() => {
              const tabConfig: Record<string, { component: JSX.Element; requiresPlan: boolean }> = {
                currentPlan: {
                  component: <NewCurrentPlan isSuperAdmin={!!isSuperAdmin} />,
                  requiresPlan: true,
                },
                upgrade: { component: <PricingView />, requiresPlan: true },
                addons: { component: <AddOnView />, requiresPlan: true },
                usage: {
                  component: (
                    <UsageAnalytics changeTab={handleTabChange} isSuperAdmin={!!isSuperAdmin} />
                  ),
                  requiresPlan: true,
                },
                invoices: { component: <InvoiceListView />, requiresPlan: true },
                plan_addons: {
                  component: <PlanAddOnView isTenant={false} />,
                  requiresPlan: false,
                },
              };

              const activeTabConfig = tabConfig[currentTab];

              if (!activeTabConfig) return null;

              if (activeTabConfig.requiresPlan && noActivePlan) {
                return <NoActivePlan changeTab={handleTabChange} isSuperAdmin={!!isSuperAdmin} />;
              }
              return activeTabConfig.component;
            })()
          ) : (
            <Box sx={{ height: '100%', width: '100%', textAlign: 'center' }}>
              <NoActivePlan changeTab={handleTabChange} isSuperAdmin={!!isSuperAdmin} />
            </Box>
          )}
        </>
      )}
    </Card>
  );
}
