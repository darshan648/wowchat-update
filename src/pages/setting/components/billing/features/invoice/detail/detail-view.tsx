import type { IInvoice } from 'src/types/invoice';
import type { ITenant } from 'src/pages/tenants/tenants.types';

import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import { Box, Stack, Typography, CircularProgress } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useParams, usePathname } from 'src/routes/hooks';

import { setTenantIdLS } from 'src/utils/localStorageUtils';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetTenantDtlMutation } from 'src/pages/tenants/slice/tenantsApi';

import { LoadingScreen } from 'src/components/loading-screen';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { InvoiceDetails } from '../invoice-details';

// ----------------------------------------------------------------------

type Props = {
  invoice?: IInvoice | null;
  isLoading?: boolean;
};

export function InvoiceDetailsView({ invoice, isLoading }: Props) {
  const { t } = useTranslate('navbar');
  const { tenantId = '', userId = '' } = useParams();
  const pathname = usePathname();
  const isTenantContext = pathname.includes('/tenant');
  const [getTenantDtl] = useGetTenantDtlMutation();
  const [currentTenant, setCurrentTenant] = useState<ITenant | null>(null);
  const [loadingTenant, setLoadingTenant] = useState(true);

  useEffect(() => {
    if (tenantId) {
      getTenantDtl(tenantId)
        .unwrap()
        .then(async (res) => {
          const tenantDtl = res?.data?.tenant ?? null;
          setTenantIdLS(tenantDtl.id ?? '');
          if (tenantDtl.ProfileURL) {
            setCurrentTenant(tenantDtl ? { ...tenantDtl } : null);
            return;
          }

          setCurrentTenant(tenantDtl ? { ...tenantDtl, ProfileURL: null } : null);
        })
        .catch((err) => {
          toast.error('Tenant Detail Not Found.');
        })
        .finally(() => {
          setLoadingTenant(false); // ✅ important
          // removeTenantIdLS();
        });
    }

    return () => {
      // removeTenantIdLS(); // Cleanup function to reset tenant ID in local storage
      setCurrentTenant(null);
      setLoadingTenant(true); // Reset when unmounting
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId]);

  if ((tenantId && loadingTenant && !currentTenant) || isLoading) {
    return (
      <Box
        sx={{
          height: '90vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={48} />
          <Typography variant="h6">{t('LOADING')}</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading={invoice?.id}
        backHref={
          isTenantContext ? paths.tenant.details(tenantId || '') : paths.setting.billing.root
        }
        links={
          isTenantContext
            ? [
                { name: `${t('TENANTS')}`, href: paths.tenant.list },
                {
                  name: currentTenant?.name || 'Unknown',
                  href: paths.tenant.details(tenantId || ''),
                },
                { name: `${t('BILLING')}`, href: '', disabled: true },
                { name: invoice?.id },
              ]
            : [
                { name: `${t('BILLING')}`, href: paths.setting.billing.root },
                { name: `${t('DETAILS')}`, href: paths.setting.billing.root, disabled: true },
                { name: invoice?.id },
              ]
        }
        sx={{ mb: 3 }}
      />

      {isLoading || (isTenantContext && tenantId && loadingTenant) ? (
        <Box sx={{ height: '100vh' }}>
          <LoadingScreen />
        </Box>
      ) : (
        <InvoiceDetails invoice={invoice} />
      )}
    </DashboardContent>
  );
}
