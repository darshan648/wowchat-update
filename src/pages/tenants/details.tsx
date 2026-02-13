import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { Box, CircularProgress, Stack, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { removeTenantIdLS, setTenantIdLS } from 'src/utils/localStorageUtils';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { DetailsPageCommon } from 'src/components/details/details';

import { TenantDetails } from './components/tenant-details';
import { useGetTenantDtlMutation } from './slice/tenantsApi';

import type { ITenant } from './tenants.types';

// ----------------------------------------------------------------------

const metadata = { title: `Tenant Details | Tenant - ${CONFIG.appName}` };

export default function TenantDetailsPage() {
  const { t } = useTranslate('translation');
  const { id = '' } = useParams();

  const [getTenantDtl] = useGetTenantDtlMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const [currentTenant, setCurrentTenant] = useState<ITenant | null>(null);
  const [loadingTenant, setLoadingTenant] = useState(true);

  const tenantUpdateHandler = (updatedData: ITenant) => {
    setCurrentTenant(updatedData);
  };

  useEffect(() => {
    if (id) {
      getTenantDtl(id)
        .unwrap()
        .then(async (res) => {
          const tenantDtl = res?.data?.tenant ?? null;
          setTenantIdLS(tenantDtl.id ?? '');
          console.log("🚀 ~ TenantDetailsPage ~ tenantDtl.id :", tenantDtl.id )
          if (tenantDtl.ProfileURL) {
            const { data: uploadFileUrl } = await getMediaUrl({
              fileName: tenantDtl?.ProfileURL ?? '',
            });
            setCurrentTenant(tenantDtl ? { ...tenantDtl, ProfileURL: uploadFileUrl } : null);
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
  }, [id]);


  if (loadingTenant && !currentTenant) {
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
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={currentTenant?.name || 'Unknown'}
        backHref={paths.tenant.root}
        breadcrumbsLink={[
          { name: `${t('TENANTS')}`, href: paths.tenant.root },
          { name: currentTenant?.name || 'Unknown' },
        ]}
        components={
          <TenantDetails
            currentTenant={currentTenant}
            loadingTenant={loadingTenant}
            tenantUpdateHandler={tenantUpdateHandler}
          />
        }
      />
    </>
  );
}
