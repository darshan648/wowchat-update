import type { RootState } from 'src/redux/store';

import { toast } from 'sonner';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState, useEffect, useCallback } from 'react';

import Grid from '@mui/material/Grid2';
import { Box, Tab, Card, Tabs, Stack, Tooltip, Typography } from '@mui/material';

import { RouterLink } from 'src/routes/components';

import validationSchema from 'src/utils/validationSchema';
import { convertUTCToLocal } from 'src/utils/format-time';
import { _userStatus, _companySize, _businessIndustry } from 'src/utils/constants';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import AddOnView from 'src/pages/setting/components/billing/features/plan/views/add-on-view';
import { UsersListView } from 'src/pages/setting/components/users/components/users-list-view';
import InvoiceListView from 'src/pages/setting/components/billing/features/invoice/invoice-list';
import NewCurrentPlan from 'src/pages/setting/components/billing/features/plan/views/current-plan-view';
import { PlanAddOnView } from 'src/pages/setting/components/billing/features/plan/views/plan-add-on-view';
import { NoActivePlan } from 'src/pages/setting/components/billing/features/plan/sections/no-active-plan-section';
import {
  useCouponListMutation,
  useGetSubscriptionListMutation,
} from 'src/pages/setting/components/billing/slice/billingApi';

import { Iconify } from 'src/components/iconify';
import { PricingView } from 'src/components/pricing/view';
import { LoadingScreen } from 'src/components/loading-screen';
import { UsageAnalytics } from 'src/components/usage-analytics';
import { FormInputField } from 'src/components/singlefieldedit/form-input-text-field';
import { FormImgUploadField } from 'src/components/singlefieldedit/form-image-upload-field';
import { FromDropdownField } from 'src/components/singlefieldedit/form-input-dropdown-field';

import { SettingPage } from './setting-page';
import { useUpdateTenantMutation } from '../slice/tenantsApi';

import type { ITenant } from '../tenants.types';

const NAV_ITEMS = [
  {
    value: 'users_list',
    label: 'USERS',
    icon: 'mdi:user',
    visible: true,
  },
  {
    value: 'settings',
    label: 'SETTINGS',
    icon: 'ic-settings',
    visible: true,
  },
  // { value: 'upgrade', label: 'CHANGE_PLAN', icon: 'solar:rocket-bold-duotone', visible: true },
  // { value: 'addons', label: 'ADDONS', icon: 'solar:layers-bold-duotone', visible: true },
  // { value: 'usage', label: 'USAGE', icon: 'solar:chart-square-bold-duotone', visible: true },
  // { value: 'invoices', label: 'BILLING', icon: 'solar:bill-list-bold-duotone', visible: true },
  // {
  //   value: 'plan_addons',
  //   label: 'PLAN_AND_ADDONS',
  //   icon: 'solar:layers-bold-duotone',
  //   visible: true,
  // },
];
const fldList = {
  ProfileURL: [{ name: 'ProfileURL', required: false }],
  supportEmail: [{ name: 'supportEmail', required: false }],
  regNumber: [{ name: 'regNumber', required: false }],
  businessIndustry: [{ name: 'businessIndustry', required: false }],
  companySize: [{ name: 'companySize', required: false }],
  createdAt: [{ name: 'createdAt', required: false }],
  status: [{ name: 'status', required: false }],
};

type TenantDetailsProps = {
  currentTenant: ITenant | null;
  loadingTenant: boolean;
  tenantUpdateHandler: (updatedData: ITenant) => void;
};

type SubscriptionData = {
  addons: { addonName: string; id: string }[];
  plan: {
    name?: string;
    startDate?: string;
    endDate?: string;
    currency?: string;
  } | null;
};

export const TenantDetails = ({
  currentTenant,
  loadingTenant,
  tenantUpdateHandler,
}: TenantDetailsProps) => {
  const [updateTenant, { isLoading: tenantUpdateLoader }] = useUpdateTenantMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();
  const [getSubscriptionList] = useGetSubscriptionListMutation();
  const [couponList] = useCouponListMutation();

  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);
  const { t } = useTranslate('translation');
  const [navItem, setNavItem] = useState(NAV_ITEMS);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscriptions] = useState<SubscriptionData | null>(null);
  const [allCoupons, setAllCoupons] = useState<any[]>([]);
  const [loadingCoupons, setLoadingCoupons] = useState(false);

  const noActivePlan = !loading && (!subscription?.plan || !subscription.plan?.name);

  const isSuperAdmin =
    loginApiData && 'role' in loginApiData && loginApiData.role === 'Super Admin';

  useEffect(() => {
    setNavItem((prev) =>
      prev.map((item) => {
        // Case 1: If tenant is MASTER → Only "users_list" visible
        if (currentTenant?.name === 'MASTER') {
          return { ...item, visible: item.value === 'users_list' };
        }

        // Case 2: If NO active plan → show users_list, addons, plan_addons
        if (noActivePlan) {
          return {
            ...item,
            visible: ['users_list', 'plan_addons'].includes(item.value),
          };
        }

        // Case 3: Active plan → hide addons + plan_addons
        if (!noActivePlan) {
          return {
            ...item,
            visible: !['plan_addons'].includes(item.value),
          };
        }

        return item;
      })
    );
  }, [currentTenant, noActivePlan]);

  const [activeTab, setActiveTab] = useState<string>('users_list');
  const [localUser, setLocalUser] = useState<ITenant | null>(currentTenant);

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
  };

  const handleOnSumbit = async (singleFielddata: any): Promise<boolean> => {
    const singleFieldEditPayload = {
      id: currentTenant?.id ?? '',
      updates: singleFielddata,
    };

    try {
      await updateTenant(singleFieldEditPayload)
        .unwrap()
        .then(async (res: any) => {
          if (singleFielddata && singleFielddata?.ProfileURL) {
            const { data: uploadFileUrl } = await getMediaUrl({
              fileName: singleFielddata?.ProfileURL ?? '',
            });
            // setLocalUser((prev) => ({ ...prev!, ProfileURL: uploadFileUrl }));
            tenantUpdateHandler({ ...currentTenant!, ProfileURL: uploadFileUrl || null });
          } else {
            // setLocalUser((prev) => ({ ...prev!, ...singleFielddata }));
            tenantUpdateHandler({ ...currentTenant!, ...singleFielddata });
          }

          toast.success(t('TENANT_UPDATED_SUCCESSFULLY'));
        });
      return true;
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong');
      setLocalUser((prev) => prev);
      return false;
    }
  };

  useEffect(() => {
    const formattedDate = (value: string) => convertUTCToLocal(value);

    const updatedCurrentTenant = currentTenant
      ? {
          ...currentTenant,
          createdAt: `${formattedDate(currentTenant.createdAt)?.date} ${formattedDate(currentTenant.createdAt).time}`,
        }
      : null;
    setLocalUser(updatedCurrentTenant);
  }, [currentTenant]);
  // ===================================================================================================================
  const fetchAllCoupons = async (search: string) => {
    setLoadingCoupons(true);
    try {
      let allCouponsFetched: any[] = [];
      let nextOffset: string | null = null;
      let hasMore = true;

      while (hasMore) {
        const payload: any = { filters: [], globalSearch: search, limit: 100 };
        if (nextOffset) payload.offset = nextOffset;

        const response = await couponList(payload).unwrap();

        const batch =
          response?.data?.coupon?.list?.map((c: any) => ({
            id: c.coupon.id,
            name: c.coupon.name,
            label: `${c.coupon.name} (${c.coupon.id})`,
            item_constraints: c.coupon.item_constraints || [],
          })) || [];

        allCouponsFetched = [...allCouponsFetched, ...batch];

        if (response?.data?.coupon?.next_offset) {
          nextOffset = response.data.coupon.next_offset;
        } else {
          hasMore = false;
        }
      }

      setAllCoupons(allCouponsFetched);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCoupons(false);
    }
  };
  // ===================================================================================================================
  const fetchSubscriptions = useCallback(async () => {
    try {
      setLoading(true);

      if (!(currentTenant as any)?.id) {
        console.warn('⚠️ No tenantId found in loginApiData');
        return;
      }

      const response = await getSubscriptionList({
        filters: [
          { fieldname: 'status', search: 'active' },
          { fieldname: 'tenantId', search: (currentTenant as any).id },
        ],
        globalSearch: '',
        page: 1,
        limit: 10,
      }).unwrap();

      if (response?.success && response?.data?.subscription) {
        const items = response.data.subscription;
        const updatedAddons = items?.addOns?.map((item: any) => ({
          ...item,
          addonName: item?.name ?? '',
          id: item?.item_price_id ?? '',
        }));

        setSubscriptions({
          addons: updatedAddons || [],
          plan: {
            ...items?.plan,
            startDate: items?.startDate,
            endDate: items?.endDate,
            currency: items?.currency || 'SAR',
          },
        });
      } else {
        setSubscriptions({ addons: [], plan: null });
      }
    } catch (err) {
      console.error('❌ Failed to fetch subscriptions:', err);
      setSubscriptions({ addons: [], plan: null });
    } finally {
      setLoading(false);
    }
  }, [getSubscriptionList, currentTenant]);

  useEffect(() => {
    fetchSubscriptions();
    fetchAllCoupons('');
  }, [fetchSubscriptions]);

  if (loadingTenant || loading || loadingCoupons) {
    return (
      <Grid container spacing={3} sx={{ my: 1, height: '70vh' }}>
        <LoadingScreen />
      </Grid>
    );
  }

  return (
    <Grid container spacing={3} sx={{ my: 1 }}>
      <Grid size={{ xs: 12, md: 2.5 }}>
        <Box sx={{ position: 'sticky', top: '0' }}>
          {/* {currentTenant && currentTenant.name !== 'MASTER' && isSuperAdmin && (
            <Card
              sx={{ my: 2, p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <BalanceDisplay variant="compact" isSuperAdmin={isSuperAdmin} noActivePlan={noActivePlan} />
            </Card>
          )} */}
          <Card sx={{ pt: 2, pb: 3, px: 3 }}>
            <Box sx={{ mb: 3 }}>
              <Box
                sx={{
                  p: 2,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  mb: 2,
                }}
              >
                <FormImgUploadField
                  label="ProfileURL"
                  name="ProfileURL"
                  resolver={zodResolver(validationSchema(fldList['ProfileURL'], t))}
                  defaultValue={localUser?.ProfileURL}
                  // isMandatory
                  handleOnSubmit={handleOnSumbit}
                  t={t}
                />
              </Box>
              <Typography variant="h5" sx={{ textAlign: 'center' }}>
                {currentTenant?.name}
              </Typography>
            </Box>

            <Typography variant="h5">{t('ABOUT')}</Typography>
            {localUser && (
              <Stack spacing={2} sx={{ py: 2, typography: 'body2' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Tooltip title={t('SUPPORT_EMAIL')}>
                    <Iconify
                      width="var(--icon-size-base)"
                      icon="fluent:mail-24-filled"
                      sx={{ mr: 1, color: 'var(--palette-action-active)', cursor: 'pointer' }}
                    />
                  </Tooltip>
                  <FormInputField
                    type="email"
                    isEditable
                    label={t('SUPPORT_EMAIL')}
                    name="supportEmail"
                    resolver={zodResolver(validationSchema(fldList['supportEmail'], t))}
                    defaultValue={localUser?.supportEmail ?? ''}
                    handleOnSubmit={handleOnSumbit}
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Tooltip title={t('CR_NUMBER')}>
                    <Iconify
                      width="var(--icon-size-base)"
                      icon="mdi:file-document-outline"
                      sx={{ mr: 1, color: 'var(--palette-action-active)', cursor: 'pointer' }}
                    />
                  </Tooltip>
                  <FormInputField
                    type="tel"
                    isEditable={false}
                    label={t('CR_NUMBER')}
                    name="regNumber"
                    resolver={zodResolver(validationSchema(fldList['regNumber'], t))}
                    defaultValue={localUser?.regNumber ?? ''}
                    isMandatory
                    handleOnSubmit={handleOnSumbit}
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Tooltip title={t('CREATED_ON')}>
                    <Iconify
                      width="var(--icon-size-base)"
                      icon="solar:calendar-bold"
                      sx={{ mr: 1, color: 'var(--palette-action-active)', cursor: 'pointer' }}
                    />
                  </Tooltip>
                  <FormInputField
                    type="tel"
                    isEditable={false}
                    label={t('CREATED_ON')}
                    name="createdAt"
                    defaultValue={localUser?.createdAt ?? ''}
                    isMandatory
                    handleOnSubmit={handleOnSumbit}
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Tooltip title={t('BUSINESS_INDUSTRY')}>
                    <Iconify
                      width="var(--icon-size-base)"
                      icon="bxs-business"
                      sx={{ mr: 1, color: 'var(--palette-action-active)', cursor: 'pointer' }}
                    />
                  </Tooltip>
                  <FromDropdownField
                    name="businessIndustry"
                    isEditable
                    label={t('BUSINESS_INDUSTRY')}
                    defaultValue={localUser?.businessIndustry ?? ''}
                    handleOnSubmit={handleOnSumbit}
                    resolver={zodResolver(validationSchema(fldList['businessIndustry'], t))}
                    options={_businessIndustry.map((opt) => ({ ...opt, label: t(opt.label) }))}
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Tooltip title={t('COMPANY_SIZE')}>
                    <Iconify
                      width="var(--icon-size-base)"
                      icon="clarity-employee-group-solid"
                      sx={{ mr: 1, color: 'var(--palette-action-active)', cursor: 'pointer' }}
                    />
                  </Tooltip>
                  <FromDropdownField
                    name="companySize"
                    isEditable
                    label={t('COMPANY_SIZE')}
                    defaultValue={localUser?.companySize ?? ''}
                    handleOnSubmit={handleOnSumbit}
                    resolver={zodResolver(validationSchema(fldList['companySize'], t))}
                    options={_companySize.map((opt) => ({ ...opt, label: t(opt.label) }))}
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Tooltip title={t('STATUS')}>
                    <Iconify
                      width="var(--icon-size-base)"
                      icon="fluent-status-12-filled"
                      sx={{ mr: 1, color: 'var(--palette-action-active)', cursor: 'pointer' }}
                    />
                  </Tooltip>

                  <FromDropdownField
                    name="status"
                    isEditable
                    label={t('STATUS')}
                    defaultValue={localUser?.status ?? ''}
                    handleOnSubmit={handleOnSumbit}
                    resolver={zodResolver(validationSchema(fldList['status'], t))}
                    options={_userStatus.map((user) => ({ label: t(user), value: user }))}
                  />
                </Box>
              </Stack>
            )}
          </Card>
        </Box>
      </Grid>

      <Grid size={{ xs: 12, md: 9.5 }}>
        <Card sx={{ py: 3, px: 1 }}>
          <Box
            sx={{
              width: 1,
              bottom: 0,
              zIndex: 9,
              px: 2,
              display: 'flex',
              position: 'absolute',
              bgcolor: 'background.paper',
              // justifyContent: { xs: 'center' },
            }}
          >
            <Tabs value={activeTab} onChange={handleChange}>
              {navItem.map(
                (tab) =>
                  tab.visible && (
                    <Tab
                      component={RouterLink}
                      key={tab.value}
                      value={tab.value}
                      icon={
                        <Iconify
                          width="var(--icon-size-base)"
                          icon={tab.icon}
                          sx={{ color: 'var(--palette-action-active)' }}
                        />
                      }
                      label={t(tab.label)}
                      href=""
                    />
                  )
              )}
            </Tabs>
          </Box>
        </Card>

        <Card
          sx={{
            my: 2,
            maxHeight: 'calc(100vh - 275px)',
            overflowY: 'auto',
            height: '100%',
          }}
        >
          {(() => {
            const changeTabHandler = (newTab: any) =>
              handleChange({} as React.SyntheticEvent, newTab);

            const noPlanProps = {
              fetchSubscriptions,
              changeTab: changeTabHandler,
            };

            const tabComponents: Record<string, JSX.Element> = {
              users_list: <UsersListView isSuperAdmin={isSuperAdmin || false} />,

              settings: (
                <SettingPage
                  currentTenant={currentTenant}
                  tenantUpdateLoader={tenantUpdateLoader}
                  handleOnSubmit={handleOnSumbit}
                />
              ),

              currentPlan: (
                <NewCurrentPlan isSuperAdmin={isSuperAdmin || false} allCoupons={allCoupons} />
              ),

              upgrade: <PricingView isTenant allCoupons={allCoupons} />,

              addons: <AddOnView isTenant allCoupons={allCoupons} />,

              usage: (
                <UsageAnalytics changeTab={changeTabHandler} isSuperAdmin={isSuperAdmin || false} />
              ),

              invoices: <InvoiceListView isTenant currentTenant={currentTenant} />,

              plan_addons: (
                <PlanAddOnView isTenant noActivePlan={noActivePlan} allCoupons={allCoupons} />
              ),
            };

            // Tabs that require active plan
            const requiresPlan = ['currentPlan', 'upgrade', 'addons', 'usage', 'invoices'];

            if (requiresPlan.includes(activeTab) && noActivePlan) {
              return <NoActivePlan {...noPlanProps} />;
            }

            return tabComponents[activeTab] || null;
          })()}
        </Card>
      </Grid>
    </Grid>
  );
};
